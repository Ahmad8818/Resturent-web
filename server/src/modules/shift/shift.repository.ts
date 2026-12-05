import { Types, FilterQuery, ClientSession } from 'mongoose';
import { ShiftModel, ShiftAssignmentModel, IShift, IShiftAssignment } from './shift.model';

const parentScope = (parent: Pick<IShift, 'restaurantId' | 'branchId'>) => ({
  restaurantId: parent.restaurantId, branchId: parent.branchId,
});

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

export class ShiftRepository {
  private buildBaseFilter(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    additionalFilters?: Record<string, any>,
  ): FilterQuery<IShift> {
    return {
      restaurantId: new Types.ObjectId(restaurantId),
      branchId: new Types.ObjectId(branchId),
      ...(additionalFilters || {}),
    };
  }

  private buildAssignmentFilter(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    additionalFilters?: Record<string, any>,
  ): FilterQuery<IShiftAssignment> {
    return {
      restaurantId: new Types.ObjectId(restaurantId),
      branchId: new Types.ObjectId(branchId),
      ...(additionalFilters || {}),
    };
  }

  private getPopulateStrategy() {
    return [
      { path: 'createdBy', select: 'name email', match: parentScope },
      { path: 'updatedBy', select: 'name email', match: parentScope },
    ];
  }

  private getAssignmentPopulateStrategy() {
    return [
      { path: 'shiftId', select: 'name shiftType startTime endTime maxStaff isActive breakMinutes lateGraceMinutes overtimeAllowedAfterMinutes', match: parentScope },
      { path: 'staffProfileId', select: 'name employeeCode employmentType status branchId userId',
        match: (assignment: IShiftAssignment) => ({ ...parentScope(assignment), userId: assignment.userId }) },
      { path: 'assignedBy', select: 'name email', match: parentScope },
    ];
  }

  async create(
    data: Partial<IShift> & { restaurantId: string | Types.ObjectId; branchId: string | Types.ObjectId },
    session?: ClientSession,
  ): Promise<IShift> {
    const [shift] = await ShiftModel.create(
      [
        {
          ...data,
          restaurantId: new Types.ObjectId(data.restaurantId),
          branchId: new Types.ObjectId(data.branchId),
        },
      ],
      session ? { session } : undefined,
    );

    const created = await this.findByIdInBranch(shift._id, shift.restaurantId, shift.branchId);
    if (!created) throw new Error('Failed to create shift');
    return created;
  }

  async findByIdInBranch(
    shiftId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<IShift | null> {
    return ShiftModel.findOne(
      this.buildBaseFilter(restaurantId, branchId, { _id: new Types.ObjectId(shiftId) }),
    ).populate(this.getPopulateStrategy());
  }

  async list(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    options: PaginationOptions = {},
  ): Promise<PaginatedResult<IShift>> {
    const { page = 1, limit = 20, sortBy = 'startTime', sortOrder = 'asc' } = options;
    const skip = (page - 1) * limit;
    const filter = this.buildBaseFilter(restaurantId, branchId);

    const [data, total] = await Promise.all([
      ShiftModel.find(filter)
        .populate(this.getPopulateStrategy())
        .sort({ [sortBy]: sortOrder === 'asc' ? 1 : -1 })
        .skip(skip)
        .limit(limit),
      ShiftModel.countDocuments(filter),
    ]);

    return {
      data,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  }

  async update(
    shiftId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    updateData: Partial<IShift>,
    session?: ClientSession,
  ): Promise<IShift | null> {
    return ShiftModel.findOneAndUpdate(
      this.buildBaseFilter(restaurantId, branchId, { _id: new Types.ObjectId(shiftId) }),
      updateData,
      { new: true, runValidators: true, session },
    ).populate(this.getPopulateStrategy());
  }

  async delete(
    shiftId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<boolean> {
    const result = await ShiftModel.deleteOne(
      this.buildBaseFilter(restaurantId, branchId, { _id: new Types.ObjectId(shiftId) }),
    );
    return result.deletedCount > 0;
  }

  // async createAssignment(
  //   data: Partial<IShiftAssignment> & {
  //     restaurantId: string | Types.ObjectId;
  //     branchId: string | Types.ObjectId;
  //   },
  //   session?: ClientSession,
  // ): Promise<IShiftAssignment> {
  //   const [assignment] = await ShiftAssignmentModel.create(
  //     [
  //       {
  //         ...data,
  //         restaurantId: new Types.ObjectId(data.restaurantId),
  //         branchId: new Types.ObjectId(data.branchId),
  //       },
  //     ],
  //     session ? { session } : undefined,
  //   );

  //   const created = await this.findAssignmentByIdInBranch(
  //     assignment._id,
  //     assignment.restaurantId,
  //     assignment.branchId,
  //   );

  //   if (!created) {
  //     throw new Error('Failed to create shift assignment');
  //   }

  //   return created;
  // }

  async createAssignment(
  data: Partial<IShiftAssignment> & {
    restaurantId: string | Types.ObjectId;
    branchId: string | Types.ObjectId;
  },
  session?: ClientSession,
): Promise<IShiftAssignment> {

  try {

    const assignment = await ShiftAssignmentModel.create(
      [
        {
          ...data,

          restaurantId: new Types.ObjectId(
            data.restaurantId
          ),

          branchId: new Types.ObjectId(
            data.branchId
          ),

          isActive: true,

          effectiveFrom:
            data.effectiveFrom || new Date(),
        },
      ],
      session ? { session } : undefined,
    );


    const createdAssignment = assignment[0];


    if(!createdAssignment){

      throw new Error(
        "Shift assignment insert failed"
      );

    }


    // return directly
    // no second query needed

    return createdAssignment;


  } catch(error:any){


    console.error(
      "CREATE SHIFT ASSIGNMENT FAILED:",
      error
    );


    throw error;

  }
}

  async findAssignmentByIdInBranch(
    assignmentId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<IShiftAssignment | null> {
    return ShiftAssignmentModel.findOne(
      this.buildAssignmentFilter(restaurantId, branchId, { _id: new Types.ObjectId(assignmentId) }),
    ).populate(this.getAssignmentPopulateStrategy());
  }

  async getStaffActiveShift(
    staffProfileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<IShiftAssignment | null> {
    const now = new Date();

    return ShiftAssignmentModel.findOne(
      this.buildAssignmentFilter(restaurantId, branchId, {
        staffProfileId: new Types.ObjectId(staffProfileId),
        isActive: true,
        effectiveFrom: { $lte: now },
        $or: [{ effectiveTo: null }, { effectiveTo: { $gte: now } }],
      }),
    )
      .populate(this.getAssignmentPopulateStrategy())
      .sort({ effectiveFrom: -1 });
  }

  async getStaffAssignments(
    staffProfileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    options: PaginationOptions = {},
  ): Promise<PaginatedResult<IShiftAssignment>> {
    const { page = 1, limit = 20, sortBy = 'effectiveFrom', sortOrder = 'desc' } = options;
    const skip = (page - 1) * limit;
    const filter = this.buildAssignmentFilter(restaurantId, branchId, {
      staffProfileId: new Types.ObjectId(staffProfileId),
    });

    const [data, total] = await Promise.all([
      ShiftAssignmentModel.find(filter)
        .populate(this.getAssignmentPopulateStrategy())
        .sort({ [sortBy]: sortOrder === 'asc' ? 1 : -1 })
        .skip(skip)
        .limit(limit),
      ShiftAssignmentModel.countDocuments(filter),
    ]);

    return {
      data,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  }

  async getShiftAssignments(
    shiftId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    activeOnly = true,
  ): Promise<IShiftAssignment[]> {
    return ShiftAssignmentModel.find(
      this.buildAssignmentFilter(restaurantId, branchId, {
        shiftId: new Types.ObjectId(shiftId),
        ...(activeOnly ? { isActive: true } : {}),
      }),
    )
      .populate(this.getAssignmentPopulateStrategy())
      .sort({ effectiveFrom: -1 });
  }

  async countActiveAssignmentsForShift(
    shiftId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    session?: ClientSession,
  ): Promise<number> {
    const query = ShiftAssignmentModel.countDocuments(
      this.buildAssignmentFilter(restaurantId, branchId, {
        shiftId: new Types.ObjectId(shiftId),
        isActive: true,
      }),
    );

    if (session) query.session(session);
    return query;
  }

  async updateAssignment(
    assignmentId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    updateData: Partial<IShiftAssignment>,
    session?: ClientSession,
  ): Promise<IShiftAssignment | null> {
    return ShiftAssignmentModel.findOneAndUpdate(
      this.buildAssignmentFilter(restaurantId, branchId, { _id: new Types.ObjectId(assignmentId) }),
      updateData,
      { new: true, runValidators: true, session },
    ).populate(this.getAssignmentPopulateStrategy());
  }

  async deactivateStaffAssignments(
    staffProfileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    session?: ClientSession,
  ): Promise<number> {
    const result = await ShiftAssignmentModel.updateMany(
      this.buildAssignmentFilter(restaurantId, branchId, {
        staffProfileId: new Types.ObjectId(staffProfileId),
        isActive: true,
      }),
      { isActive: false, effectiveTo: new Date() },
      { session },
    );

    return result.modifiedCount;
  }

  async findCurrentStaffShift(
    staffProfileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ) {
    const now = new Date();

    const assignment = await ShiftAssignmentModel.findOne({
      staffProfileId: new Types.ObjectId(staffProfileId),
      restaurantId: new Types.ObjectId(restaurantId),
      branchId: new Types.ObjectId(branchId),
      isActive: true,
      effectiveFrom: { $lte: now },
      $or: [{ effectiveTo: null }, { effectiveTo: { $gte: now } }],
    })
      .populate({
        path: 'shiftId',
        match: { restaurantId, branchId },
        select: 'name startTime endTime shiftType workingDays isActive breakMinutes lateGraceMinutes overtimeAllowedAfterMinutes',
      })
      .lean() as any;

    if (!assignment) return null;

    return {
      assignmentId: assignment._id,
      shift: assignment.shiftId
        ? {
            _id: assignment.shiftId._id,
            name: assignment.shiftId.name,
            startTime: assignment.shiftId.startTime,
            endTime: assignment.shiftId.endTime,
            shiftType: assignment.shiftId.shiftType,
            breakMinutes: assignment.shiftId.breakMinutes ?? 0,
            lateGraceMinutes: assignment.shiftId.lateGraceMinutes ?? 0,
            overtimeAllowedAfterMinutes: assignment.shiftId.overtimeAllowedAfterMinutes ?? 0,
          }
        : null,
      effectiveFrom: assignment.effectiveFrom,
      effectiveTo: assignment.effectiveTo,
    };
  }
}

export default new ShiftRepository();
