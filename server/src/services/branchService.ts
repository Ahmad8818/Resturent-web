import BranchModel, { IBranch } from '../models/Branch';
import RestaurantModel from '../models/Restaurant';
import { runTransactionWithRetry } from '../utils/transaction';
import AppError from '../utils/AppError';
import { deleteImage } from './cloudinaryService';

export class BranchService {

    
    static async getAllBranches(restaurantId: string, allowedBranchIds: string[]) {
        return await BranchModel.find({ restaurantId, isActive: true, _id: { $in: allowedBranchIds } }).sort({ name: 1 });
    }

    static async getBranchById(id: string, restaurantId: string) {
        const branch = await BranchModel.findOne({ _id: id, restaurantId });
        if (!branch) throw new AppError('Branch not found.', 404);
        return branch;
    }

    static async createBranch(body: Partial<IBranch>, restaurantId: string, ownerId: string) {
        const name = body.name;
        return runTransactionWithRetry(async session => {
            // Branch creation and restaurant deletion both write the parent within their transaction.
            const parent = await RestaurantModel.updateOne(
                { _id: restaurantId, owner: ownerId, isActive: true }, { $inc: { __v: 1 } }, { session },
            );
            if (!parent.matchedCount) throw new AppError('Restaurant not found.', 404);
            if (name) {
                const existingBranch = await BranchModel.exists({ restaurantId, name }).session(session);
                if (existingBranch) {
                    throw new AppError(`Branch "${name}" already exists in this restaurant.`, 400);
                }
            }

            const [branch] = await BranchModel.create([{
                restaurantId,
                name: body.name,
                description: body.description,
                location: body.location,
                contact: body.contact,
                totalCapacity: body.totalCapacity,
                maxBookingDuration: body.maxBookingDuration || 120,
                minBookingDuration: body.minBookingDuration || 60,
                bufferTime: body.bufferTime || 15,
                operatingHours: body.operatingHours,
                reservationSettings: {
                    enabled: body.reservationSettings?.enabled ?? true,
                    slotInterval: body.reservationSettings?.slotInterval ?? 30,
                    maxAdvanceDays: body.reservationSettings?.maxAdvanceDays ?? 30,
                    reservationStartOffset: body.reservationSettings?.reservationStartOffset ?? 0,
                    reservationEndOffset: body.reservationSettings?.reservationEndOffset ?? 60,
                    minGuestsPerReservation: body.reservationSettings?.minGuestsPerReservation ?? 1,
                    maxGuestsPerReservation: body.reservationSettings?.maxGuestsPerReservation ?? 12,
                },
            }], { session });

            return branch;
        });
    }

    static async updateBranch(id: string, body: any, restaurantId: string) {
        const existing = await BranchModel.findOne({ _id: id, restaurantId });
        if (!existing) throw new AppError('Branch not found.', 404);

        const updatePayload: any = {
            ...body,
        };

        // Prevent changing restaurantId after creation
        delete updatePayload.restaurantId;

        if (body.reservationSettings) {
            updatePayload.reservationSettings = {
                enabled: body.reservationSettings.enabled ?? existing.reservationSettings?.enabled ?? true,
                slotInterval: body.reservationSettings.slotInterval ?? existing.reservationSettings?.slotInterval ?? 30,
                maxAdvanceDays: body.reservationSettings.maxAdvanceDays ?? existing.reservationSettings?.maxAdvanceDays ?? 30,
                reservationStartOffset:
                    body.reservationSettings.reservationStartOffset ??
                    existing.reservationSettings?.reservationStartOffset ??
                    0,
                reservationEndOffset:
                    body.reservationSettings.reservationEndOffset ??
                    existing.reservationSettings?.reservationEndOffset ??
                    60,
                minGuestsPerReservation:
                    body.reservationSettings.minGuestsPerReservation ??
                    existing.reservationSettings?.minGuestsPerReservation ??
                    1,
                maxGuestsPerReservation:
                    body.reservationSettings.maxGuestsPerReservation ??
                    existing.reservationSettings?.maxGuestsPerReservation ??
                    12,
            };
        }

        if (updatePayload.image && existing.image?.public_id && existing.image.public_id !== updatePayload.image.public_id) {
            await deleteImage(existing.image.public_id);
        }

        const branch = await BranchModel.findByIdAndUpdate(id, updatePayload, {
            new: true,
            runValidators: true,
        });

        if (!branch) throw new AppError('Branch not found.', 404);
        return branch;
    }

    static async deleteBranch(id: string, restaurantId: string) {
        const branch = await BranchModel.findOne({ _id: id, restaurantId });
        if (!branch) throw new AppError('Branch not found.', 404);

        if (branch.image?.public_id) {
            await deleteImage(branch.image.public_id);
        }

        await BranchModel.findOneAndDelete({ _id: id, restaurantId });
        return null;
    }

    static async getBranchTables(id: string, restaurantId: string) {
        const TableModel = require('../models/Table').default;

        const branch = await BranchModel.findOne({ _id: id, restaurantId, isActive: true });
        if (!branch) throw new AppError('Branch not found.', 404);

        const tables = await TableModel.find({ branchId: id, isActive: true }).sort({ tableNumber: 1 });
        return tables;
    }
}
