import { ClientSession, FilterQuery } from 'mongoose';
import TableModel from '../models/Table';
import TableBookingModel, { ITableBooking } from '../models/TableBooking';
import BranchModel from '../models/Branch';
import AppError from '../utils/AppError';
import { runTransactionWithRetry } from '../utils/transaction';
import { CreateBookingInput } from '../schemas/additionalSchemas';

const activeStatuses = ['pending', 'confirmed', 'seated'];
const minute = 60_000;

export const timeToMinutes = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
};

export function bookingStart(date: Date, time: string) {
    const result = new Date(date);
    const [hours, minutes] = time.split(':').map(Number);
    result.setHours(hours, minutes, 0, 0);
    return result;
}

export function reservationDate(value: string) {
    const date = new Date(value + 'T00:00:00');
    const actual = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0')].join('-');
    if (actual !== value) throw new AppError('Invalid reservation date.', 400);
    return date;
}

export async function expireOldBookings(branchId: string) {
    const now = new Date();
    const bookings = await TableBookingModel.find({ branchId, date: { $lte: now }, status: { $in: ['pending', 'confirmed'] } })
        .select('status date time').lean();
    const writes = bookings.filter(b => bookingStart(b.date, b.time).getTime() + 15 * minute < now.getTime())
        .map(({ _id, status, date, time }) => ({ updateOne: {
            filter: { _id, branchId, status, date, time }, update: { $set: { status: 'no_show' as const } },
        } }));
    if (writes.length) await TableBookingModel.bulkWrite(writes);
}

async function operatingHours(branchId: string, date: Date, session: ClientSession | null = null) {
    if (!branchId) throw new AppError('Select a branch for the reservation.', 400);
    const branch = await BranchModel.findOne({ _id: branchId, isActive: true }).select('operatingHours').session(session).lean();
    if (!branch) throw new AppError('Branch not found.', 404);
    return branch.operatingHours.find(hours => hours.dayOfWeek === date.getDay());
}

async function validateWindow(branchId: string, date: Date, time: string, duration: number, session: ClientSession | null = null) {
    const hours = await operatingHours(branchId, date, session);
    const start = timeToMinutes(time);
    if (!hours || start < timeToMinutes(hours.openTime) || start + duration > timeToMinutes(hours.closeTime)) {
        throw new AppError('Reservation falls outside branch operating hours.', 400);
    }
    if (bookingStart(date, time).getTime() < Date.now() + 30 * minute) {
        throw new AppError('Reservations require 30 minutes advance notice.', 400);
    }
}

// Read the eligible tables and their active reservations once per branch/day.
async function dailyAvailability(branchId: string, date: Date, guests: number, session: ClientSession | null = null,
    tableId?: string, excludeBooking?: string) {
    const end = new Date(date);
    end.setDate(end.getDate() + 1);
    const tables = await TableModel.find({ branchId, isActive: true, capacity: { $gte: guests }, ...(tableId && { _id: tableId }) })
        .select('tableNumber capacity type').sort({ capacity: 1, _id: 1 }).session(session).lean();
    const bookings = await TableBookingModel.find({
        branchId, date: { $gte: date, $lt: end }, table: { $in: tables.map(t => t._id) },
        status: { $in: activeStatuses }, ...(excludeBooking && { _id: { $ne: excludeBooking } }),
    }).select('table time duration').session(session).lean();
    const occupied = new Map<string, { start: number; end: number }[]>();
    for (const booking of bookings) {
        const key = String(booking.table);
        const intervals = occupied.get(key) ?? [];
        const start = timeToMinutes(booking.time);
        intervals.push({ start, end: start + (booking.duration || 60) });
        occupied.set(key, intervals);
    }
    return (start: number, duration: number) => tables.filter(table =>
        !occupied.get(String(table._id))?.some(interval => start < interval.end && start + duration > interval.start));
}

export async function getAvailabilityDetails(branchId: string, date: Date, time: string, guests: number, duration = 60) {
    await validateWindow(branchId, date, time, duration);
    const available = await dailyAvailability(branchId, date, guests);
    const availableTables = available(timeToMinutes(time), duration);
    return { availableTables, availableSlots: [] as string[], canBook: Boolean(availableTables.length) };
}

export async function getAvailableTimeSlots(branchId: string, date: Date, guests: number, interval = 30, duration = 60) {
    const hours = await operatingHours(branchId, date);
    if (!hours) return [];
    const available = await dailyAvailability(branchId, date, guests);
    const result: string[] = [];
    const earliest = Date.now() + 30 * minute;
    for (let start = timeToMinutes(hours.openTime); start + duration <= timeToMinutes(hours.closeTime); start += interval) {
        const time = String(Math.floor(start / 60)).padStart(2, '0') + ':' + String(start % 60).padStart(2, '0');
        if (bookingStart(date, time).getTime() >= earliest && available(start, duration).length) result.push(time);
    }
    return result;
}

async function allocate(session: ClientSession, branchId: string, date: Date, time: string, guests: number, duration: number,
    tableId?: string, excludeBooking?: string) {
    await validateWindow(branchId, date, time, duration, session);
    const available = await dailyAvailability(branchId, date, guests, session, tableId, excludeBooking);
    const table = available(timeToMinutes(time), duration)[0];
    if (!table) throw new AppError('No eligible table is available for this reservation.', 409);
    // A concurrent allocation writes the same table. MongoDB retries the losing transaction with a fresh snapshot.
    const lock = await TableModel.updateOne({ _id: table._id, branchId, isActive: true, capacity: { $gte: guests } },
        { $inc: { __v: 1 } }, { session });
    if (!lock.matchedCount) throw new AppError('Table availability changed.', 409);
    return table;
}

export async function createBookingWithValidation(data: CreateBookingInput, branchId: string, userId?: string) {
    const date = reservationDate(data.date);
    const duration = data.duration ?? 60;
    return runTransactionWithRetry(async session => {
        const table = await allocate(session, branchId, date, data.time, data.guests, duration, data.tableId);
        const [booking] = await TableBookingModel.create([{ branchId, user: userId, table: table._id, name: data.name,
            email: data.email, phone: data.phone, date, time: data.time, guests: data.guests, duration,
            specialRequest: data.specialRequest, tableType: data.tableType || table.type, status: 'pending' }], { session });
        return booking;
    });
}

type BookingEdit = Partial<Pick<CreateBookingInput, 'date' | 'time' | 'guests' | 'duration' | 'tableId' | 'specialRequest'>>;
export async function updateReservation(filter: FilterQuery<ITableBooking>, edit: BookingEdit, admin: boolean) {
    return runTransactionWithRetry(async session => {
        const booking = await TableBookingModel.findOne(filter).session(session);
        if (!booking) throw new AppError('Booking not found.', 404);
        if (!admin && ['confirmed', 'completed'].includes(booking.status)) throw new AppError('Cannot edit this booking.', 400);
        const set: Partial<ITableBooking> = {};
        if (edit.specialRequest !== undefined) set.specialRequest = edit.specialRequest;
        if ([edit.date, edit.time, edit.guests, edit.duration, edit.tableId].some(value => value !== undefined)) {
            const date = edit.date ? reservationDate(edit.date) : new Date(booking.date);
            date.setHours(0, 0, 0, 0);
            const time = edit.time ?? booking.time, duration = edit.duration ?? booking.duration, guests = edit.guests ?? booking.guests;
            const table = await allocate(session, String(booking.branchId), date, time, guests, duration,
                edit.tableId ?? booking.table?.toString(), String(booking._id));
            Object.assign(set, { date, time, duration, guests, table: table._id, tableType: table.type });
        }
        const updated = await TableBookingModel.findOneAndUpdate({ ...filter, status: booking.status }, { $set: set },
            { session, new: true, runValidators: true });
        if (!updated) throw new AppError('Reservation changed.', 409);
        return updated;
    });
}
