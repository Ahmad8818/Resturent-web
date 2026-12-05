import { Types, FilterQuery } from 'mongoose';
import AttendanceModel, { IAttendance } from './attendance.model';
import AppError from '../../utils/AppError';
import { getPkDayRange } from './attendance.utils';

export interface PaginationOptions {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

const ALLOWED_SORT_FIELDS = new Set([
  'date',
  'createdAt',
  'updatedAt',
  'workingHours',
  'lateMinutes',
  'overtimeMinutes',
  'status',
]);

function sanitizeSortBy(sortBy?: string) {
  if (!sortBy) return 'date';
  return ALLOWED_SORT_FIELDS.has(sortBy) ? sortBy : 'date';
}

export class AttendanceRepository {
  private buildBaseFilter(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    additionalFilters?: Record<string, any>,
  ): FilterQuery<IAttendance> {
    return {
      restaurantId: new Types.ObjectId(restaurantId),
      branchId: new Types.ObjectId(branchId),
      ...additionalFilters,
    };
  }

  private getPopulateStrategy(restaurantId: string | Types.ObjectId, branchId: string | Types.ObjectId) {
    const local = { restaurantId, branchId };
    const account = { restaurantId: { $in: [restaurantId, null] }, branchId };
    return [
      { path: 'staffProfileId', select: 'name employeeCode userId branchId status',
        match: (row: IAttendance) => ({ ...local, userId: row.userId }),
        populate: { path: 'userId', select: 'name email role phone avatar status', match: account } },
      { path: 'userId', select: 'name email role', match: account },
      { path: 'shiftId', select: 'name startTime endTime workingDays shiftType isActive breakMinutes lateGraceMinutes overtimeAllowedAfterMinutes', match: local },
      { path: 'manualEntryBy', select: 'name email', match: account },
    ];
  }

  async create(
    data: Partial<IAttendance> & {
      restaurantId: string | Types.ObjectId;
      branchId: string | Types.ObjectId;
    },
  ): Promise<IAttendance> {
    const attendanceData = {
      ...data,
      restaurantId: new Types.ObjectId(data.restaurantId),
      branchId: new Types.ObjectId(data.branchId),
    };

    const attendance = await AttendanceModel.create(attendanceData);

    const populatedAttendance = await this.findByIdInBranch(
      attendance._id.toString(),
      data.restaurantId.toString(),
      data.branchId.toString(),
    );

    if (!populatedAttendance) {
      throw new AppError('Attendance created but failed to fetch record', 500);
    }

    return populatedAttendance;
  }

  async findByIdInBranch(
    attendanceId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    guard: FilterQuery<IAttendance> = {},
  ): Promise<IAttendance | null> {
    const filter = this.buildBaseFilter(restaurantId, branchId, {
      ...guard,
      _id: new Types.ObjectId(attendanceId),
    });

    return AttendanceModel.findOne(filter).populate(this.getPopulateStrategy(restaurantId, branchId));
  }

  async findByStaffAndDate(
    staffProfileId: string | Types.ObjectId,
    date: Date,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    guard: FilterQuery<IAttendance> = {},
  ): Promise<IAttendance | null> {
    const { start, end } = getPkDayRange(date);

    const filter = this.buildBaseFilter(restaurantId, branchId, {
      ...guard,
      staffProfileId: new Types.ObjectId(staffProfileId),
      date: { $gte: start, $lte: end },
    });

    return AttendanceModel.findOne(filter).populate(this.getPopulateStrategy(restaurantId, branchId));
  }

  async findByStaffAndDateRange(
    staffProfileId: string | Types.ObjectId,
    startDate: Date,
    endDate: Date,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    options?: PaginationOptions,
    guard: FilterQuery<IAttendance> = {},
  ): Promise<PaginatedResult<IAttendance>> {
    const page = options?.page || 1;
    const limit = options?.limit || 30;
    const sortBy = sanitizeSortBy(options?.sortBy);
    const sortOrder = options?.sortOrder === 'asc' ? 1 : -1;

    const start = getPkDayRange(startDate).start;
    const end = getPkDayRange(endDate).end;

    const filter = this.buildBaseFilter(restaurantId, branchId, {
      ...guard,
      staffProfileId: new Types.ObjectId(staffProfileId),
      date: { $gte: start, $lte: end },
    });

    const [data, total] = await Promise.all([
      AttendanceModel.find(filter)
        .populate(this.getPopulateStrategy(restaurantId, branchId))
        .sort({ [sortBy]: sortOrder })
        .skip((page - 1) * limit)
        .limit(limit),
      AttendanceModel.countDocuments(filter),
    ]);

    return {
      data,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  }

  async findByDateInBranch(
    date: Date,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    options?: PaginationOptions,
  ): Promise<PaginatedResult<IAttendance>> {
    const page = options?.page || 1;
    const limit = options?.limit || 50;
    const { start, end } = getPkDayRange(date);

    const filter = this.buildBaseFilter(restaurantId, branchId, {
      date: { $gte: start, $lte: end },
    });

    const [data, total] = await Promise.all([
      AttendanceModel.find(filter)
        .populate(this.getPopulateStrategy(restaurantId, branchId))
        .skip((page - 1) * limit)
        .limit(limit),
      AttendanceModel.countDocuments(filter),
    ]);

    return {
      data,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  }

  async update(
    attendanceId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    updateData: Partial<IAttendance>,
    guard: FilterQuery<IAttendance> = {},
  ): Promise<IAttendance | null> {
    const filter = this.buildBaseFilter(restaurantId, branchId, {
      ...guard,
      _id: new Types.ObjectId(attendanceId),
    });

    return AttendanceModel.findOneAndUpdate(filter, updateData, {
      new: true,
      runValidators: true,
    }).populate(this.getPopulateStrategy(restaurantId, branchId));
  }

  async getStatsByStatus(restaurantId: string | Types.ObjectId, branchId: string | Types.ObjectId, date: Date) {
    const { start, end } = getPkDayRange(date);

    return AttendanceModel.aggregate([
      {
        $match: {
          restaurantId: new Types.ObjectId(restaurantId),
          branchId: new Types.ObjectId(branchId),
          date: {
            $gte: start,
            $lte: end,
          },
        },
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          status: '$_id',
          count: 1,
        },
      },
    ]);
  }

  async delete(
    attendanceId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<boolean> {
    const filter = this.buildBaseFilter(restaurantId, branchId, {
      _id: new Types.ObjectId(attendanceId),
    });

    const result = await AttendanceModel.deleteOne(filter);
    return result.deletedCount > 0;
  }

  async exists(
    attendanceId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<boolean> {
    const filter = this.buildBaseFilter(restaurantId, branchId, {
      _id: new Types.ObjectId(attendanceId),
    });

    return (await AttendanceModel.countDocuments(filter)) > 0;
  }
}

export default new AttendanceRepository();