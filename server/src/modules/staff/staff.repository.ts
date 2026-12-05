import { Types, FilterQuery, ClientSession } from 'mongoose';
import StaffProfileModel, { IStaffProfile } from './staff.model';
import UserModel from '../../models/User';
import RestaurantModel from '../../models/Restaurant';
import { workforceRoles } from '../../repositories/user.repository';
import AppError from '../../utils/AppError';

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

export class StaffRepository {
  private buildBaseFilter(
    restaurantId: string | Types.ObjectId,
    branchId?: string | Types.ObjectId,
    additionalFilters?: Record<string, any>,
  ): FilterQuery<IStaffProfile> {
    const filter: FilterQuery<IStaffProfile> = {
      restaurantId: new Types.ObjectId(restaurantId),
      ...(additionalFilters || {}),
    };

    if (branchId) {
      filter.branchId = new Types.ObjectId(branchId);
    }

    return filter;
  }

  private async getPopulateStrategy(restaurantId: string | Types.ObjectId, session?: ClientSession) {
    const restaurant = await RestaurantModel.findById(restaurantId).select('owner').session(session ?? null).lean();
    const actorMatch = (profile: IStaffProfile) => ({
      $or: [
        { restaurantId: profile.restaurantId, branchId: profile.branchId },
        ...(restaurant?.owner ? [{ _id: restaurant.owner }] : []),
      ],
    });
    return [
      {
        path: 'userId',
        match: (profile: IStaffProfile) => ({
          restaurantId: { $in: [profile.restaurantId, null] }, branchId: profile.branchId, role: { $in: workforceRoles },
        }),
        select: 'name email phone avatar status role branchId restaurantId managerScope',
      },
      { path: 'createdBy', select: 'name email', match: actorMatch },
      { path: 'updatedBy', select: 'name email', match: actorMatch },
    ];
  }

  private userCollectionName(): string {
    return UserModel.collection.name;
  }

  private resolveSortField(sortBy?: string): string {
    if (!sortBy) return 'createdAt';
    if (sortBy === 'name') return 'userId.name';
    if (sortBy === 'email') return 'userId.email';
    return sortBy;
  }

  private buildSearchMatch(search?: string): Record<string, any> {
    if (!search) return {};

    return {
      $or: [
        { employeeCode: { $regex: search, $options: 'i' } },
        { cnic: { $regex: search, $options: 'i' } },
        { 'userId.name': { $regex: search, $options: 'i' } },
        { 'userId.email': { $regex: search, $options: 'i' } },
        { 'userId.phone': { $regex: search, $options: 'i' } },
      ],
    };
  }

  private buildAggregationPipeline(params: {
    restaurantId: string | Types.ObjectId;
    branchId?: string | Types.ObjectId;
    filters?: {
      status?: string;
      role?: string;
      employmentType?: string;
      search?: string;
    };
    options?: PaginationOptions;
  }) {
    const { restaurantId, branchId, filters, options } = params;
    const page = options?.page || 1;
    const limit = options?.limit || 20;
    const sortBy = this.resolveSortField(options?.sortBy);
    const sortOrder = options?.sortOrder === 'asc' ? 1 : -1;
    const now = new Date();

    const baseMatch: Record<string, any> = {
      restaurantId: new Types.ObjectId(restaurantId),
    };

    if (branchId) {
      baseMatch.branchId = new Types.ObjectId(branchId);
    }

    if (filters?.status) baseMatch.status = filters.status;
    if (filters?.employmentType) baseMatch.employmentType = filters.employmentType;

    const pipeline: any[] = [
      { $match: baseMatch },
      {
        $lookup: {
          from: this.userCollectionName(),
          let: { uid: '$userId', tenant: '$restaurantId', branch: '$branchId' },
          pipeline: [
            { $match: { role: { $in: workforceRoles }, $expr: { $and: [
              { $eq: ['$_id', '$$uid'] }, { $eq: ['$branchId', '$$branch'] },
              { $eq: [{ $ifNull: ['$restaurantId', '$$tenant'] }, '$$tenant'] },
            ] } } },
            {
              $project: {
                name: 1,
                email: 1,
                phone: 1,
                avatar: 1,
                status: 1,
                role: 1,
                branchId: 1,
                restaurantId: 1,
                managerScope: 1,
              },
            },
          ],
          as: 'userId',
        },
      },
      {
        $unwind: {
          path: '$userId',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: 'shiftassignments',
          let: { staffId: '$_id', tenant: '$restaurantId', branch: '$branchId', user: '$userId._id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$staffProfileId', '$$staffId'] },
                    { $eq: ['$restaurantId', '$$tenant'] },
                    { $eq: ['$branchId', '$$branch'] },
                    { $eq: ['$userId', '$$user'] },
                    { $eq: ['$isActive', true] },
                    { $lte: ['$effectiveFrom', now] },
                    {
                      $or: [
                        { $eq: ['$effectiveTo', null] },
                        { $gte: ['$effectiveTo', now] },
                      ],
                    },
                  ],
                },
              },
            },
            {
              $lookup: {
                from: 'shifts',
                localField: 'shiftId',
                foreignField: '_id',
                pipeline: [{ $match: { $expr: { $and: [
                  { $eq: ['$restaurantId', '$$tenant'] }, { $eq: ['$branchId', '$$branch'] },
                ] } } }],
                as: 'shift',
              },
            },
            {
              $unwind: {
                path: '$shift',
                preserveNullAndEmptyArrays: false,
              },
            },
            {
              $project: {
                _id: 1,
                assignmentId: '$_id',
                shift: {
                  _id: '$shift._id',
                  name: '$shift.name',
                  startTime: '$shift.startTime',
                  endTime: '$shift.endTime',
                  shiftType: '$shift.shiftType',
                  breakMinutes: '$shift.breakMinutes',
                  lateGraceMinutes: '$shift.lateGraceMinutes',
                  overtimeAllowedAfterMinutes: '$shift.overtimeAllowedAfterMinutes',
                },
              },
            },
            { $limit: 1 },
          ],
          as: 'currentShift',
        },
      },
      {
        $unwind: {
          path: '$currentShift',
          preserveNullAndEmptyArrays: true,
        },
      },
    ];

    if (filters?.role) {
      pipeline.push({ $match: { 'userId.role': filters.role } });
    }

    if (filters?.search) {
      pipeline.push({ $match: this.buildSearchMatch(filters.search) });
    }

    pipeline.push(
      { $sort: { [sortBy]: sortOrder } },
      {
        $facet: {
          data: [{ $skip: (page - 1) * limit }, { $limit: limit }],
          total: [{ $count: 'count' }],
        },
      },
    );

    return { pipeline, page, limit };
  }

  async create(
    data: Partial<IStaffProfile> & {
      restaurantId: string | Types.ObjectId;
      branchId: string | Types.ObjectId;
    },
    createdBy: string | Types.ObjectId,
    session?: ClientSession,
  ): Promise<IStaffProfile> {
    const account = await UserModel.exists({
      _id: data.userId, restaurantId: data.restaurantId, branchId: data.branchId, role: { $in: workforceRoles },
    }).session(session ?? null);
    if (!account) throw new AppError('Staff account not found in this branch.', 404);
    const [staff] = await StaffProfileModel.create(
      [
        {
          ...data,
          restaurantId: new Types.ObjectId(data.restaurantId),
          branchId: new Types.ObjectId(data.branchId),
          createdBy: new Types.ObjectId(createdBy),
        },
      ],
      session ? { session } : undefined,
    );

    const createdStaff = await this.findByIdInBranch(
      staff._id.toString(),
      data.restaurantId,
      data.branchId,
      session,
    );

    if (!createdStaff) {
      throw new Error('Failed to create staff profile');
    }

    return createdStaff;
  }

  async findByIdInBranch(
    staffId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId?: string | Types.ObjectId,
    session?: ClientSession,
  ): Promise<IStaffProfile | null> {
    const filter = this.buildBaseFilter(restaurantId, branchId, {
      _id: new Types.ObjectId(staffId),
    });

    const query = StaffProfileModel.findOne(filter).populate(await this.getPopulateStrategy(restaurantId, session));
    if (session) query.session(session);
    const profile = await query;
    return profile?.userId ? profile : null;
  }

  async findAll(
    restaurantId: string | Types.ObjectId,
    branchId?: string | Types.ObjectId,
    options?: PaginationOptions,
    filters?: any,
  ): Promise<PaginatedResult<IStaffProfile>> {
    const { pipeline, page, limit } = this.buildAggregationPipeline({
      restaurantId,
      branchId,
      options,
      filters,
    });

    const [result] = await StaffProfileModel.aggregate(pipeline);

    const data = result?.data || [];
    const total = result?.total?.[0]?.count || 0;

    return {
      data,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async findWithFilters(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    filters: {
      status?: string;
      role?: string;
      employmentType?: string;
      search?: string;
    },
    options?: PaginationOptions,
  ): Promise<PaginatedResult<IStaffProfile>> {
    const { pipeline, page, limit } = this.buildAggregationPipeline({
      restaurantId,
      branchId,
      filters,
      options,
    });

    const [result] = await StaffProfileModel.aggregate(pipeline);

    const data = result?.data || [];
    const total = result?.total?.[0]?.count || 0;

    return {
      data,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async update(
    staffId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    updateData: Partial<IStaffProfile>,
    updatedBy: string | Types.ObjectId,
    session?: ClientSession,
  ): Promise<IStaffProfile | null> {
    const filter = this.buildBaseFilter(restaurantId, branchId, {
      _id: new Types.ObjectId(staffId),
    });

    return StaffProfileModel.findOneAndUpdate(
      filter,
      {
        ...updateData,
        updatedBy: new Types.ObjectId(updatedBy),
        updatedAt: new Date(),
      },
      { new: true, runValidators: true, session },
    ).populate(await this.getPopulateStrategy(restaurantId, session));
  }

  async delete(
    staffId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    softDelete: boolean = true,
  ): Promise<boolean> {
    const filter = this.buildBaseFilter(restaurantId, branchId, {
      _id: new Types.ObjectId(staffId),
    });

    if (softDelete) {
      const result = await StaffProfileModel.findOneAndUpdate(
        filter,
        { status: 'terminated', exitDate: new Date() },
        { new: true },
      );
      return !!result;
    }

    const result = await StaffProfileModel.deleteOne(filter);
    return result.deletedCount > 0;
  }

  async countByStatus(
    restaurantId: string | Types.ObjectId,
    branchId?: string | Types.ObjectId,
  ): Promise<Record<string, number>> {
    const filter = this.buildBaseFilter(restaurantId, branchId);

    const counts = await StaffProfileModel.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const result: Record<string, number> = {
      active: 0,
      on_leave: 0,
      suspended: 0,
      terminated: 0,
      resigned: 0,
    };

    counts.forEach((item) => {
      result[item._id] = item.count;
    });

    return result;
  }

  async findByRole(
    role: string,
    restaurantId: string | Types.ObjectId,
    branchId?: string | Types.ObjectId,
    options?: PaginationOptions,
  ): Promise<PaginatedResult<IStaffProfile>> {
    return this.findWithFilters(restaurantId, branchId as any, { role }, options);
  }

  async findByType(
    role: string,
    restaurantId: string | Types.ObjectId,
    branchId?: string | Types.ObjectId,
    options?: PaginationOptions,
  ): Promise<PaginatedResult<IStaffProfile>> {
    return this.findByRole(role, restaurantId, branchId, options);
  }

  async exists(
    staffId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId?: string | Types.ObjectId,
  ): Promise<boolean> {
    const filter = this.buildBaseFilter(restaurantId, branchId, {
      _id: new Types.ObjectId(staffId),
    });

    return (await StaffProfileModel.countDocuments(filter)) > 0;
  }

  async getActiveCount(
    restaurantId: string | Types.ObjectId,
    branchId?: string | Types.ObjectId,
  ): Promise<number> {
    const filter = this.buildBaseFilter(restaurantId, branchId, {
      status: 'active',
    });

    return StaffProfileModel.countDocuments(filter);
  }

  async search(
    query: string,
    restaurantId: string | Types.ObjectId,
    branchId?: string | Types.ObjectId,
    options?: PaginationOptions,
  ): Promise<PaginatedResult<IStaffProfile>> {
    return this.findWithFilters(restaurantId, branchId as any, { search: query }, options);
  }
}

export default new StaffRepository();
