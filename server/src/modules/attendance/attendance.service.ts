import { FilterQuery, Types } from 'mongoose';
import { IAttendance, AttendanceStatus } from './attendance.model';
import attendanceRepository, { PaginationOptions } from './attendance.repository';
import AppError from '../../utils/AppError';
import { shiftService } from '../shift/shift.service';
import {
  calculateAttendanceMetrics,
  ShiftTimingLike,
  buildShiftSnapshot,
} from './attendance.utils';

type AttendanceWithShift = IAttendance & {
  shiftId?: any;
  shiftSnapshot?: any;
};

type AttendanceUiState = 'NO_SHIFT' | 'CAN_CHECK_IN' | 'CAN_CHECK_OUT' | 'COMPLETED';

function isFinalStatus(status?: AttendanceStatus | string) {
  return ['absent', 'on_leave', 'holiday', 'sick'].includes(String(status || ''));
}

export class AttendanceService {
  private extractShiftTiming(source: any): ShiftTimingLike | null {
    if (!source) return null;

    const shift = source?.shift ? source.shift : source;

    if (typeof shift === 'object' && shift.startTime && shift.endTime) {
      return {
        _id: shift._id?.toString?.() || shift._id,
        name: shift.name,
        shiftType: shift.shiftType,
        startTime: shift.startTime,
        endTime: shift.endTime,
        breakMinutes: shift.breakMinutes ?? 0,
        lateGraceMinutes: shift.lateGraceMinutes ?? 0,
        overtimeAllowedAfterMinutes: shift.overtimeAllowedAfterMinutes ?? 0,
      };
    }

    return null;
  }

  private async resolveAssignedShiftForStaff(
    staffProfileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<ShiftTimingLike | null> {
    const current = await shiftService.getCurrentStaffShift(staffProfileId, restaurantId, branchId);
    return this.extractShiftTiming(current);
  }

  private async requireAssignedShiftForStaff(
    staffProfileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<ShiftTimingLike> {
    const shift = await this.resolveAssignedShiftForStaff(staffProfileId, restaurantId, branchId);

    if (!shift || !shift._id) {
      throw new AppError('No assigned shift found for this staff member', 400);
    }

    return shift;
  }

  private async resolveShiftContextForAttendance(
    attendanceOrStaffId:
      | AttendanceWithShift
      | { staffProfileId: Types.ObjectId | string; shiftId?: any; shiftSnapshot?: any },
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<ShiftTimingLike | null> {
    try {
      const snapshot = this.extractShiftTiming((attendanceOrStaffId as any).shiftSnapshot);
      if (snapshot) return snapshot;

      const existingShift = (attendanceOrStaffId as AttendanceWithShift).shiftId;
      const existingShiftTiming = this.extractShiftTiming(existingShift);
      if (existingShiftTiming) return existingShiftTiming;

      if (existingShift && typeof existingShift === 'string') {
        const shift = await shiftService.getShiftById(existingShift, restaurantId, branchId);
        return this.extractShiftTiming(shift);
      }

      const staffProfileId = (attendanceOrStaffId as any).staffProfileId;
      if (!staffProfileId) return null;

      return this.resolveAssignedShiftForStaff(staffProfileId, restaurantId, branchId);
    } catch {
      return null;
    }
  }

  async createAttendance(
    data: Partial<IAttendance>,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<IAttendance> {
    if (!data.staffProfileId || !data.userId || !data.date) {
      throw new AppError('Staff ID, User ID, and Date are required', 400);
    }

    const existing = await attendanceRepository.findByStaffAndDate(
      data.staffProfileId,
      data.date,
      restaurantId,
      branchId,
    );

    if (existing) {
      throw new AppError('Attendance already recorded for this date', 409);
    }

    const checkIn = data.checkIn ? new Date(data.checkIn) : undefined;
    const checkOut = data.checkOut ? new Date(data.checkOut) : undefined;
    const statusValue = String(data.status || 'present');

    const requiresShift =
      !!checkIn || !!checkOut || !!data.shiftId || ['present', 'late'].includes(statusValue);

    const shift = requiresShift
      ? await this.requireAssignedShiftForStaff(data.staffProfileId, restaurantId, branchId)
      : await this.resolveAssignedShiftForStaff(data.staffProfileId, restaurantId, branchId).catch(
          () => null,
        );

    const metrics = calculateAttendanceMetrics({
      checkIn,
      checkOut,
      shift,
    });

    const status =
      data.status && !['present', 'late'].includes(data.status)
        ? data.status
        : checkIn
          ? metrics.lateMinutes > 0
            ? 'late'
            : 'present'
          : (data.status || 'absent');

    return attendanceRepository.create({
      ...data,
      shiftId: shift?._id ? new Types.ObjectId(String(shift._id)) : (data.shiftId as any) || null,
      shiftSnapshot: shift ? (buildShiftSnapshot(shift) as any) : null,
      checkIn,
      checkOut,
      scheduledStart: metrics.scheduledStart,
      scheduledEnd: metrics.scheduledEnd,
      lateMinutes: metrics.lateMinutes,
      overtimeMinutes: metrics.overtimeMinutes,
      grossWorkingMinutes: metrics.grossWorkingMinutes,
      breakMinutesApplied: metrics.breakMinutesApplied,
      netWorkingMinutes: metrics.netWorkingMinutes,
      workingHours: metrics.workingHours,
      restaurantId: new Types.ObjectId(restaurantId),
      branchId: new Types.ObjectId(branchId),
      status,
    });
  }

  async getAttendanceById(
    attendanceId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    guard: FilterQuery<IAttendance> = {},
  ): Promise<IAttendance> {
    const attendance = await attendanceRepository.findByIdInBranch(
      attendanceId,
      restaurantId,
      branchId,
      guard,
    );

    if (!attendance) {
      throw new AppError('Attendance record not found', 404);
    }

    return attendance;
  }

  async getStaffAttendance(
    staffProfileId: string | Types.ObjectId,
    startDate: Date,
    endDate: Date,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    options?: PaginationOptions,
    guard: FilterQuery<IAttendance> = {},
  ) {
    return attendanceRepository.findByStaffAndDateRange(
      staffProfileId,
      startDate,
      endDate,
      restaurantId,
      branchId,
      options,
      guard,
    );
  }

  async getDailyAttendance(
    date: Date,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    options?: PaginationOptions,
  ) {
    return attendanceRepository.findByDateInBranch(date, restaurantId, branchId, options);
  }

  async getAttendanceContextForStaff(
    staffProfileId: string | Types.ObjectId,
    date: Date,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    guard: FilterQuery<IAttendance> = {},
  ) {
    const [attendance, shift] = await Promise.all([
      attendanceRepository.findByStaffAndDate(staffProfileId, date, restaurantId, branchId, guard),
      this.resolveAssignedShiftForStaff(staffProfileId, restaurantId, branchId),
    ]);

    let uiState: AttendanceUiState = 'NO_SHIFT';

    if (shift) {
      if (attendance?.checkIn && attendance?.checkOut) uiState = 'COMPLETED';
      else if (attendance?.checkIn && !attendance?.checkOut) uiState = 'CAN_CHECK_OUT';
      else uiState = 'CAN_CHECK_IN';
    }

    return {
      date,
      attendance,
      shift,
      uiState,
      canCheckIn: uiState === 'CAN_CHECK_IN',
      canCheckOut: uiState === 'CAN_CHECK_OUT',
      hasShift: !!shift,
    };
  }

  async markCheckIn(
    attendanceId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    checkInTime?: Date,
    guard: FilterQuery<IAttendance> = {},
  ): Promise<IAttendance> {
    const attendance = await attendanceRepository.findByIdInBranch(
      attendanceId,
      restaurantId,
      branchId,
      guard,
    );

    if (!attendance) {
      throw new AppError('Attendance record not found', 404);
    }

    if (attendance.checkIn) {
      throw new AppError('Already checked in', 409);
    }

    const checkInDate = checkInTime || new Date();

    const shift = await this.resolveShiftContextForAttendance(
      attendance as AttendanceWithShift,
      restaurantId,
      branchId,
    );

    if (!shift) {
      throw new AppError('No assigned shift found for this staff member', 400);
    }

    const metrics = calculateAttendanceMetrics({
      checkIn: checkInDate,
      shift,
    });

    const status = metrics.lateMinutes > 0 ? 'late' : 'present';

    const updated = await attendanceRepository.update(
      attendanceId,
      restaurantId,
      branchId,
      {
        checkIn: checkInDate,
        shiftId: attendance.shiftId || (shift?._id ? new Types.ObjectId(String(shift._id)) : undefined),
        shiftSnapshot: attendance.shiftSnapshot || buildShiftSnapshot(shift),
        scheduledStart: metrics.scheduledStart,
        scheduledEnd: metrics.scheduledEnd,
        lateMinutes: metrics.lateMinutes,
        overtimeMinutes: 0,
        grossWorkingMinutes: 0,
        breakMinutesApplied: 0,
        netWorkingMinutes: 0,
        workingHours: 0,
        status,
      },
      { ...guard, checkIn: null, checkOut: null },
    );

    if (!updated) {
      throw new AppError('Clock state changed.', 409);
    }

    return updated;
  }

  async markCheckOut(
    attendanceId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    checkOutTime?: Date,
    guard: FilterQuery<IAttendance> = {},
  ): Promise<IAttendance> {
    const attendance = await attendanceRepository.findByIdInBranch(
      attendanceId,
      restaurantId,
      branchId,
      guard,
    );

    if (!attendance) {
      throw new AppError('Attendance record not found', 404);
    }

    if (!attendance.checkIn) {
      throw new AppError('Must check-in before check-out', 400);
    }

    if (attendance.checkOut) {
      throw new AppError('Already checked out', 409);
    }

    const checkOutDate = checkOutTime || new Date();

    const shift = await this.resolveShiftContextForAttendance(
      attendance as AttendanceWithShift,
      restaurantId,
      branchId,
    );

    if (!shift) {
      throw new AppError('No assigned shift found for this staff member', 400);
    }

    const metrics = calculateAttendanceMetrics({
      checkIn: attendance.checkIn,
      checkOut: checkOutDate,
      shift,
    });

    const updated = await attendanceRepository.update(
      attendanceId,
      restaurantId,
      branchId,
      {
        checkOut: checkOutDate,
        shiftId: attendance.shiftId || (shift?._id ? new Types.ObjectId(String(shift._id)) : undefined),
        shiftSnapshot: attendance.shiftSnapshot || buildShiftSnapshot(shift),
        scheduledStart: metrics.scheduledStart || attendance.scheduledStart,
        scheduledEnd: metrics.scheduledEnd || attendance.scheduledEnd,
        lateMinutes: metrics.lateMinutes || attendance.lateMinutes,
        overtimeMinutes: metrics.overtimeMinutes,
        grossWorkingMinutes: metrics.grossWorkingMinutes,
        breakMinutesApplied: metrics.breakMinutesApplied,
        netWorkingMinutes: metrics.netWorkingMinutes,
        workingHours: metrics.workingHours,
        status: attendance.lateMinutes > 0 || metrics.lateMinutes > 0 ? 'late' : 'present',
      },
      { ...guard, checkIn: attendance.checkIn, checkOut: null },
    );

    if (!updated) {
      throw new AppError('Clock state changed.', 409);
    }

    return updated;
  }

  async updateAttendance(
    attendanceId: string | Types.ObjectId,
    updateData: Partial<IAttendance>,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<IAttendance> {
    const existing = await attendanceRepository.findByIdInBranch(
      attendanceId,
      restaurantId,
      branchId,
    );

    if (!existing) {
      throw new AppError('Attendance record not found', 404);
    }

    const nextCheckIn = updateData.checkIn ? new Date(updateData.checkIn) : existing.checkIn;
    const nextCheckOut = updateData.checkOut ? new Date(updateData.checkOut) : existing.checkOut;

    const shift = await this.resolveShiftContextForAttendance(
      existing as AttendanceWithShift,
      restaurantId,
      branchId,
    );

    const metrics = calculateAttendanceMetrics({
      checkIn: nextCheckIn || undefined,
      checkOut: nextCheckOut || undefined,
      shift: shift || (existing.shiftSnapshot as any),
    });

    const finalUpdate: Partial<IAttendance> = {
      ...updateData,
      checkIn: nextCheckIn,
      checkOut: nextCheckOut,
      shiftId:
        updateData.shiftId ||
        existing.shiftId ||
        (shift?._id ? new Types.ObjectId(String(shift._id)) : undefined),
      shiftSnapshot: existing.shiftSnapshot || buildShiftSnapshot(shift),
      scheduledStart: metrics.scheduledStart || existing.scheduledStart,
      scheduledEnd: metrics.scheduledEnd || existing.scheduledEnd,
      lateMinutes: metrics.lateMinutes,
      overtimeMinutes: metrics.overtimeMinutes,
      grossWorkingMinutes: metrics.grossWorkingMinutes,
      breakMinutesApplied: metrics.breakMinutesApplied,
      netWorkingMinutes: metrics.netWorkingMinutes,
      workingHours: metrics.workingHours,
      status:
        updateData.status ||
        (nextCheckIn
          ? metrics.lateMinutes > 0
            ? 'late'
            : 'present'
          : existing.status),
    };

    const updated = await attendanceRepository.update(
      attendanceId,
      restaurantId,
      branchId,
      finalUpdate,
    );

    if (!updated) {
      throw new AppError('Failed to update attendance', 500);
    }

    return updated;
  }

  async recordManualAttendance(
    staffProfileId: string | Types.ObjectId,
    userId: string | Types.ObjectId,
    date: Date,
    status: AttendanceStatus,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    recordedBy: string | Types.ObjectId,
    notes?: string,
    checkIn?: Date,
    checkOut?: Date,
    shiftId?: string | Types.ObjectId,
  ): Promise<IAttendance> {
    const existing = await attendanceRepository.findByStaffAndDate(
      staffProfileId,
      date,
      restaurantId,
      branchId,
    );

    const shift =
      checkIn || checkOut || !isFinalStatus(status) || shiftId
        ? await this.resolveShiftContextForAttendance(
            { staffProfileId, shiftId },
            restaurantId,
            branchId,
          )
        : await this.resolveShiftContextForAttendance(
            { staffProfileId, shiftId },
            restaurantId,
            branchId,
          ).catch(() => null);

    const metrics = calculateAttendanceMetrics({
      checkIn,
      checkOut,
      shift,
    });

    const finalStatus =
      checkIn && !['absent', 'on_leave', 'holiday', 'sick'].includes(status)
        ? metrics.lateMinutes > 0
          ? 'late'
          : 'present'
        : status;

    if (existing) {
      const updated = await attendanceRepository.update(
        existing._id,
        restaurantId,
        branchId,
        {
          status: finalStatus,
          checkIn: checkIn || existing.checkIn,
          checkOut: checkOut || existing.checkOut,
          shiftId:
            existing.shiftId ||
            (shift?._id ? new Types.ObjectId(String(shift._id)) : undefined),
          shiftSnapshot: existing.shiftSnapshot || buildShiftSnapshot(shift),
          scheduledStart: metrics.scheduledStart || existing.scheduledStart,
          scheduledEnd: metrics.scheduledEnd || existing.scheduledEnd,
          lateMinutes: metrics.lateMinutes,
          overtimeMinutes: metrics.overtimeMinutes,
          grossWorkingMinutes: metrics.grossWorkingMinutes,
          breakMinutesApplied: metrics.breakMinutesApplied,
          netWorkingMinutes: metrics.netWorkingMinutes,
          workingHours: metrics.workingHours,
          isManualEntry: true,
          manualEntryBy: new Types.ObjectId(recordedBy),
          notes,
        },
      );

      if (!updated) {
        throw new AppError('Failed to update manual attendance', 500);
      }

      return updated;
    }

    return attendanceRepository.create({
      staffProfileId: new Types.ObjectId(staffProfileId),
      userId: new Types.ObjectId(userId),
      date,
      status: finalStatus,
      shiftId: shift?._id ? new Types.ObjectId(String(shift._id)) : shiftId ? new Types.ObjectId(String(shiftId)) : undefined,
      shiftSnapshot: buildShiftSnapshot(shift) as any,
      checkIn,
      checkOut,
      scheduledStart: metrics.scheduledStart,
      scheduledEnd: metrics.scheduledEnd,
      lateMinutes: metrics.lateMinutes,
      overtimeMinutes: metrics.overtimeMinutes,
      grossWorkingMinutes: metrics.grossWorkingMinutes,
      breakMinutesApplied: metrics.breakMinutesApplied,
      netWorkingMinutes: metrics.netWorkingMinutes,
      workingHours: metrics.workingHours,
      isManualEntry: true,
      manualEntryBy: new Types.ObjectId(recordedBy),
      notes,
      restaurantId: new Types.ObjectId(restaurantId),
      branchId: new Types.ObjectId(branchId),
    });
  }

  async deleteAttendance(
    attendanceId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<boolean> {
    const exists = await attendanceRepository.exists(attendanceId, restaurantId, branchId);

    if (!exists) {
      throw new AppError('Attendance record not found', 404);
    }

    return attendanceRepository.delete(attendanceId, restaurantId, branchId);
  }

  async getAttendanceStats(
    date: Date,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ) {
    return attendanceRepository.getStatsByStatus(restaurantId, branchId, date);
  }

  async getMonthlyReport(
    staffProfileId: string | Types.ObjectId,
    year: number,
    month: number,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const result = await attendanceRepository.findByStaffAndDateRange(
      staffProfileId,
      startDate,
      endDate,
      restaurantId,
      branchId,
      { page: 1, limit: 100 },
    );

    const totalLateMinutes = result.data.reduce((sum, a) => sum + (a.lateMinutes || 0), 0);
    const totalOvertimeMinutes = result.data.reduce((sum, a) => sum + (a.overtimeMinutes || 0), 0);
    const totalGrossWorkingHours = result.data.reduce(
      (sum, a) => sum + ((a.grossWorkingMinutes || 0) / 60),
      0,
    );
    const totalNetWorkingHours = result.data.reduce((sum, a) => sum + (a.workingHours || 0), 0);

    const stats = {
      totalDays: result.data.length,
      presentDays: result.data.filter((a) => a.status === 'present').length,
      absentDays: result.data.filter((a) => a.status === 'absent').length,
      lateDays: result.data.filter((a) => a.status === 'late').length,
      sickDays: result.data.filter((a) => a.status === 'sick').length,
      onLeaveDays: result.data.filter((a) => a.status === 'on_leave').length,
      halfDays: result.data.filter((a) => a.status === 'half_day').length,
      totalLateMinutes,
      totalOvertimeMinutes,
      totalGrossWorkingHours,
      totalNetWorkingHours,
      averageWorkingHours: result.data.length > 0 ? totalNetWorkingHours / result.data.length : 0,
    };

    return {
      records: result.data,
      summary: stats,
      month,
      year,
    };
  }

  getUiState(
    attendance?: Pick<IAttendance, 'checkIn' | 'checkOut' | 'shiftId' | 'shiftSnapshot'> | null,
  ): AttendanceUiState {
    if (!attendance?.shiftId && !attendance?.shiftSnapshot) return 'NO_SHIFT';
    if (attendance?.checkIn && attendance?.checkOut) return 'COMPLETED';
    if (attendance?.checkIn && !attendance?.checkOut) return 'CAN_CHECK_OUT';
    return 'CAN_CHECK_IN';
  }
}

export const attendanceService = new AttendanceService();