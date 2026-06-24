import { Types } from 'mongoose';
import {
  SalaryProfileModel,
  SalaryPaymentModel,
  AdvancePaymentModel,
  StaffDueModel,
  ISalaryProfile,
  ISalaryPayment,
  IAdvancePayment,
  IStaffDue,
} from './payroll.model';

export interface PaginationOptions {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  status?: string;
  staffProfileId?: string;
  isActive?: boolean;
  period?: string;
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

function toObjectId(id: string | Types.ObjectId) {
  return id instanceof Types.ObjectId ? id : new Types.ObjectId(id);
}

function roundMoney(value: unknown): number {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? Number(n.toFixed(2)) : 0;
}

function populateSalaryProfile<T>(query: T) {
  return (query as any).populate([
    {
      path: 'staffProfileId',
      select: 'employeeCode employmentType joiningDate exitDate status salary branchId restaurantId userId',
    },
    {
      path: 'userId',
      select: 'name email phone avatar status role branchId restaurantId managerScope staffProfileId',
    },
    {
      path: 'createdBy',
      select: 'name email',
    },
    {
      path: 'updatedBy',
      select: 'name email',
    },
  ]);
}

function populateSalaryPayment<T>(query: T) {
  return (query as any).populate([
    {
      path: 'staffProfileId',
      select: 'employeeCode employmentType joiningDate exitDate status salary branchId restaurantId userId',
    },
    {
      path: 'userId',
      select: 'name email phone avatar status role branchId restaurantId managerScope staffProfileId',
    },
    {
      path: 'processedBy',
      select: 'name email',
    },
  ]);
}

function populateAdvancePayment<T>(query: T) {
  return (query as any).populate([
    {
      path: 'staffProfileId',
      select: 'employeeCode employmentType joiningDate exitDate status salary branchId restaurantId userId',
    },
    {
      path: 'userId',
      select: 'name email phone avatar status role branchId restaurantId managerScope staffProfileId',
    },
    {
      path: 'reviewedBy',
      select: 'name email',
    },
  ]);
}

function populateStaffDue<T>(query: T) {
  return (query as any).populate([
    {
      path: 'staffProfileId',
      select: 'employeeCode employmentType joiningDate exitDate status salary branchId restaurantId userId',
    },
    {
      path: 'userId',
      select: 'name email phone avatar status role branchId restaurantId managerScope staffProfileId',
    },
    {
      path: 'createdBy',
      select: 'name email',
    },
  ]);
}

export class PayrollRepository {
  private buildBaseFilter(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    additionalFilters: Record<string, any> = {},
  ): Record<string, any> {
    return {
      restaurantId: toObjectId(restaurantId),
      branchId: toObjectId(branchId),
      ...additionalFilters,
    };
  }

  async createSalaryProfile(
    data: Partial<ISalaryProfile> & {
      restaurantId: string | Types.ObjectId;
      branchId: string | Types.ObjectId;
    },
  ): Promise<ISalaryProfile> {
    const profile = await SalaryProfileModel.create({
      ...data,
      restaurantId: toObjectId(data.restaurantId),
      branchId: toObjectId(data.branchId),
      baseAmount: roundMoney(data.baseAmount),
      standardHoursPerDay: Number(data.standardHoursPerDay ?? 8),
    });

    return populateSalaryProfile(profile) as Promise<ISalaryProfile>;
  }

  async findByStaffId(
    staffProfileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<ISalaryProfile | null> {
    const query = SalaryProfileModel.findOne(
      this.buildBaseFilter(restaurantId, branchId, {
        staffProfileId: toObjectId(staffProfileId),
      }),
    );
    return populateSalaryProfile(query);
  }

  async findSalaryProfileById(
    profileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<ISalaryProfile | null> {
    const query = SalaryProfileModel.findOne(
      this.buildBaseFilter(restaurantId, branchId, {
        _id: toObjectId(profileId),
      }),
    );
    return populateSalaryProfile(query);
  }

  async findActiveSalaryProfiles(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<ISalaryProfile[]> {
    const query = SalaryProfileModel.find(
      this.buildBaseFilter(restaurantId, branchId, { isActive: true }),
    ).sort({ createdAt: -1 });

    return populateSalaryProfile(query) as Promise<ISalaryProfile[]>;
  }

  async listAllActiveSalaryProfiles(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<ISalaryProfile[]> {
    return this.findActiveSalaryProfiles(restaurantId, branchId);
  }

  async listSalaryProfiles(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    options: PaginationOptions = {},
  ): Promise<PaginatedResult<ISalaryProfile>> {
    const {
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      isActive,
      staffProfileId,
    } = options;

    const skip = (page - 1) * limit;
    const filter: Record<string, any> = this.buildBaseFilter(restaurantId, branchId, {});
    if (typeof isActive === 'boolean') filter.isActive = isActive;
    if (staffProfileId) filter.staffProfileId = toObjectId(staffProfileId);

    const [profiles, total] = await Promise.all([
      populateSalaryProfile(
        SalaryProfileModel.find(filter)
          .sort({ [sortBy]: sortOrder === 'asc' ? 1 : -1 })
          .skip(skip)
          .limit(limit),
      ),
      SalaryProfileModel.countDocuments(filter),
    ]);

    return {
      data: profiles as any,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  }

  async updateSalaryProfile(
    profileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    updateData: Partial<ISalaryProfile>,
  ): Promise<ISalaryProfile | null> {
    const normalizedUpdate: Record<string, any> = { ...updateData };

    if (normalizedUpdate.baseAmount !== undefined) normalizedUpdate.baseAmount = roundMoney(normalizedUpdate.baseAmount);
    if (normalizedUpdate.standardHoursPerDay !== undefined) {
      normalizedUpdate.standardHoursPerDay = Number(normalizedUpdate.standardHoursPerDay);
    }

    const query = SalaryProfileModel.findOneAndUpdate(
      this.buildBaseFilter(restaurantId, branchId, {
        _id: toObjectId(profileId),
      }),
      normalizedUpdate,
      { new: true, runValidators: true },
    );

    return populateSalaryProfile(query);
  }

  async updateSalaryProfileByStaffId(
    staffProfileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    updateData: Partial<ISalaryProfile>,
  ): Promise<ISalaryProfile | null> {
    const normalizedUpdate: Record<string, any> = { ...updateData };

    if (normalizedUpdate.baseAmount !== undefined) normalizedUpdate.baseAmount = roundMoney(normalizedUpdate.baseAmount);
    if (normalizedUpdate.standardHoursPerDay !== undefined) {
      normalizedUpdate.standardHoursPerDay = Number(normalizedUpdate.standardHoursPerDay);
    }

    const query = SalaryProfileModel.findOneAndUpdate(
      this.buildBaseFilter(restaurantId, branchId, {
        staffProfileId: toObjectId(staffProfileId),
      }),
      normalizedUpdate,
      { new: true, runValidators: true },
    );

    return populateSalaryProfile(query);
  }

  async createPayment(
    data: Partial<ISalaryPayment> & {
      restaurantId: string | Types.ObjectId;
      branchId: string | Types.ObjectId;
    },
  ): Promise<ISalaryPayment> {
    const payment = await SalaryPaymentModel.create({
      ...data,
      restaurantId: toObjectId(data.restaurantId),
      branchId: toObjectId(data.branchId),
      baseAmount: roundMoney(data.baseAmount),
      calculatedBase: roundMoney(data.calculatedBase),
      bonus: roundMoney(data.bonus),
      dailyRate: roundMoney(data.dailyRate),
      hourlyRate: roundMoney(data.hourlyRate),
      absentDeduction: roundMoney(data.absentDeduction),
      halfDayDeduction: roundMoney(data.halfDayDeduction),
      unpaidLeaveDeduction: roundMoney(data.unpaidLeaveDeduction),
      sickLeaveDeduction: roundMoney(data.sickLeaveDeduction),
      latePenalty: roundMoney(data.latePenalty),
      overtimeBonus: roundMoney(data.overtimeBonus),
      advanceDeduction: roundMoney(data.advanceDeduction),
      otherDuesDeduction: roundMoney(data.otherDuesDeduction),
      grossPay: roundMoney(data.grossPay),
      totalDeductions: roundMoney(data.totalDeductions),
      netPayable: roundMoney(data.netPayable),
      totalLateMinutes: roundMoney(data.totalLateMinutes),
      totalOvertimeMinutes: roundMoney(data.totalOvertimeMinutes),
      totalNetWorkingMinutes: roundMoney(data.totalNetWorkingMinutes),
      calculationSnapshot: data.calculationSnapshot ?? {},
    });

    return populateSalaryPayment(payment) as Promise<ISalaryPayment>;
  }

  async findPaymentById(
    paymentId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<ISalaryPayment | null> {
    const query = SalaryPaymentModel.findOne(
      this.buildBaseFilter(restaurantId, branchId, { _id: toObjectId(paymentId) }),
    );
    return populateSalaryPayment(query);
  }

  async findByStaffAndPeriod(
    staffProfileId: string | Types.ObjectId,
    period: string,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<ISalaryPayment | null> {
    const query = SalaryPaymentModel.findOne(
      this.buildBaseFilter(restaurantId, branchId, {
        staffProfileId: toObjectId(staffProfileId),
        period,
      }),
    );
    return populateSalaryPayment(query);
  }

  async listPayments(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    options: PaginationOptions = {},
  ): Promise<PaginatedResult<ISalaryPayment>> {
    const {
      page = 1,
      limit = 20,
      sortBy = 'period',
      sortOrder = 'desc',
      status,
      staffProfileId,
      period,
    } = options;

    const skip = (page - 1) * limit;
    const filter: Record<string, any> = this.buildBaseFilter(restaurantId, branchId, {});
    if (status) filter.status = status;
    if (staffProfileId) filter.staffProfileId = toObjectId(staffProfileId);
    if (period) filter.period = period;

    const [payments, total] = await Promise.all([
      populateSalaryPayment(
        SalaryPaymentModel.find(filter)
          .sort({ [sortBy]: sortOrder === 'asc' ? 1 : -1 })
          .skip(skip)
          .limit(limit),
      ),
      SalaryPaymentModel.countDocuments(filter),
    ]);

    return {
      data: payments as any,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  }

  async findByStatus(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    status: string,
  ): Promise<ISalaryPayment[]> {
    const query = SalaryPaymentModel.find(this.buildBaseFilter(restaurantId, branchId, { status })).sort({
      period: -1,
    });
    return populateSalaryPayment(query) as Promise<ISalaryPayment[]>;
  }

  async updatePayment(
    paymentId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    updateData: Partial<ISalaryPayment>,
  ): Promise<ISalaryPayment | null> {
    const normalizedUpdate: Record<string, any> = { ...updateData };

    if (normalizedUpdate.baseAmount !== undefined) normalizedUpdate.baseAmount = roundMoney(normalizedUpdate.baseAmount);
    if (normalizedUpdate.calculatedBase !== undefined) normalizedUpdate.calculatedBase = roundMoney(normalizedUpdate.calculatedBase);
    if (normalizedUpdate.bonus !== undefined) normalizedUpdate.bonus = roundMoney(normalizedUpdate.bonus);
    if (normalizedUpdate.dailyRate !== undefined) normalizedUpdate.dailyRate = roundMoney(normalizedUpdate.dailyRate);
    if (normalizedUpdate.hourlyRate !== undefined) normalizedUpdate.hourlyRate = roundMoney(normalizedUpdate.hourlyRate);
    if (normalizedUpdate.absentDeduction !== undefined) normalizedUpdate.absentDeduction = roundMoney(normalizedUpdate.absentDeduction);
    if (normalizedUpdate.halfDayDeduction !== undefined) normalizedUpdate.halfDayDeduction = roundMoney(normalizedUpdate.halfDayDeduction);
    if (normalizedUpdate.unpaidLeaveDeduction !== undefined) normalizedUpdate.unpaidLeaveDeduction = roundMoney(normalizedUpdate.unpaidLeaveDeduction);
    if (normalizedUpdate.sickLeaveDeduction !== undefined) normalizedUpdate.sickLeaveDeduction = roundMoney(normalizedUpdate.sickLeaveDeduction);
    if (normalizedUpdate.latePenalty !== undefined) normalizedUpdate.latePenalty = roundMoney(normalizedUpdate.latePenalty);
    if (normalizedUpdate.overtimeBonus !== undefined) normalizedUpdate.overtimeBonus = roundMoney(normalizedUpdate.overtimeBonus);
    if (normalizedUpdate.advanceDeduction !== undefined) normalizedUpdate.advanceDeduction = roundMoney(normalizedUpdate.advanceDeduction);
    if (normalizedUpdate.otherDuesDeduction !== undefined) normalizedUpdate.otherDuesDeduction = roundMoney(normalizedUpdate.otherDuesDeduction);
    if (normalizedUpdate.grossPay !== undefined) normalizedUpdate.grossPay = roundMoney(normalizedUpdate.grossPay);
    if (normalizedUpdate.totalDeductions !== undefined) normalizedUpdate.totalDeductions = roundMoney(normalizedUpdate.totalDeductions);
    if (normalizedUpdate.netPayable !== undefined) normalizedUpdate.netPayable = roundMoney(normalizedUpdate.netPayable);
    if (normalizedUpdate.totalLateMinutes !== undefined) normalizedUpdate.totalLateMinutes = roundMoney(normalizedUpdate.totalLateMinutes);
    if (normalizedUpdate.totalOvertimeMinutes !== undefined) normalizedUpdate.totalOvertimeMinutes = roundMoney(normalizedUpdate.totalOvertimeMinutes);
    if (normalizedUpdate.totalNetWorkingMinutes !== undefined) normalizedUpdate.totalNetWorkingMinutes = roundMoney(normalizedUpdate.totalNetWorkingMinutes);

    const query = SalaryPaymentModel.findOneAndUpdate(
      this.buildBaseFilter(restaurantId, branchId, { _id: toObjectId(paymentId) }),
      normalizedUpdate,
      { new: true, runValidators: true },
    );

    return populateSalaryPayment(query);
  }

  async createAdvance(
    data: Partial<IAdvancePayment> & {
      restaurantId: string | Types.ObjectId;
      branchId: string | Types.ObjectId;
    },
  ): Promise<IAdvancePayment> {
    const advance = await AdvancePaymentModel.create({
      ...data,
      restaurantId: toObjectId(data.restaurantId),
      branchId: toObjectId(data.branchId),
      amountRequested: roundMoney(data.amountRequested),
      amountApproved: data.amountApproved === undefined ? undefined : roundMoney(data.amountApproved),
      monthlyDeductionInstallment:
        data.monthlyDeductionInstallment === undefined
          ? undefined
          : roundMoney(data.monthlyDeductionInstallment),
      amountSettled: roundMoney(data.amountSettled),
    });

    return populateAdvancePayment(advance) as Promise<IAdvancePayment>;
  }

  async findAdvanceById(
    advanceId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<IAdvancePayment | null> {
    const query = AdvancePaymentModel.findOne(
      this.buildBaseFilter(restaurantId, branchId, { _id: toObjectId(advanceId) }),
    );
    return populateAdvancePayment(query);
  }

  async listAdvances(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    options: PaginationOptions = {},
  ): Promise<PaginatedResult<IAdvancePayment>> {
    const {
      page = 1,
      limit = 20,
      sortBy = 'requestDate',
      sortOrder = 'desc',
      status,
      staffProfileId,
    } = options;

    const skip = (page - 1) * limit;
    const filter: Record<string, any> = this.buildBaseFilter(restaurantId, branchId, {});
    if (status) filter.status = status;
    if (staffProfileId) filter.staffProfileId = toObjectId(staffProfileId);

    const [advances, total] = await Promise.all([
      populateAdvancePayment(
        AdvancePaymentModel.find(filter)
          .sort({ [sortBy]: sortOrder === 'asc' ? 1 : -1 })
          .skip(skip)
          .limit(limit),
      ),
      AdvancePaymentModel.countDocuments(filter),
    ]);

    return {
      data: advances as any,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  }

  async findPendingAdvances(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<IAdvancePayment[]> {
    const query = AdvancePaymentModel.find(
      this.buildBaseFilter(restaurantId, branchId, { status: 'pending' }),
    ).sort({ requestDate: -1 });

    return populateAdvancePayment(query) as Promise<IAdvancePayment[]>;
  }

  async updateAdvance(
    advanceId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    updateData: Partial<IAdvancePayment>,
  ): Promise<IAdvancePayment | null> {
    const normalizedUpdate: Record<string, any> = { ...updateData };

    if (normalizedUpdate.amountRequested !== undefined) normalizedUpdate.amountRequested = roundMoney(normalizedUpdate.amountRequested);
    if (normalizedUpdate.amountApproved !== undefined) normalizedUpdate.amountApproved = roundMoney(normalizedUpdate.amountApproved);
    if (normalizedUpdate.monthlyDeductionInstallment !== undefined) normalizedUpdate.monthlyDeductionInstallment = roundMoney(normalizedUpdate.monthlyDeductionInstallment);
    if (normalizedUpdate.amountSettled !== undefined) normalizedUpdate.amountSettled = roundMoney(normalizedUpdate.amountSettled);

    const query = AdvancePaymentModel.findOneAndUpdate(
      this.buildBaseFilter(restaurantId, branchId, { _id: toObjectId(advanceId) }),
      normalizedUpdate,
      { new: true, runValidators: true },
    );

    return populateAdvancePayment(query);
  }

  async createDue(
    data: Partial<IStaffDue> & {
      restaurantId: string | Types.ObjectId;
      branchId: string | Types.ObjectId;
    },
  ): Promise<IStaffDue> {
    const due = await StaffDueModel.create({
      ...data,
      restaurantId: toObjectId(data.restaurantId),
      branchId: toObjectId(data.branchId),
      totalAmount: roundMoney(data.totalAmount),
      amountPaid: roundMoney(data.amountPaid),
    });

    return populateStaffDue(due) as Promise<IStaffDue>;
  }

  async findDueById(
    dueId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<IStaffDue | null> {
    const query = StaffDueModel.findOne(
      this.buildBaseFilter(restaurantId, branchId, { _id: toObjectId(dueId) }),
    );
    return populateStaffDue(query);
  }

  async listDues(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    options: PaginationOptions = {},
  ): Promise<PaginatedResult<IStaffDue>> {
    const {
      page = 1,
      limit = 20,
      sortBy = 'incurredDate',
      sortOrder = 'desc',
      status,
      staffProfileId,
    } = options;

    const skip = (page - 1) * limit;
    const filter: Record<string, any> = this.buildBaseFilter(restaurantId, branchId, {});
    if (status) filter.status = status;
    if (staffProfileId) filter.staffProfileId = toObjectId(staffProfileId);

    const [dues, total] = await Promise.all([
      populateStaffDue(
        StaffDueModel.find(filter)
          .sort({ [sortBy]: sortOrder === 'asc' ? 1 : -1 })
          .skip(skip)
          .limit(limit),
      ),
      StaffDueModel.countDocuments(filter),
    ]);

    return {
      data: dues as any,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  }

  async getStaffOutstandingDues(
    staffProfileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<IStaffDue[]> {
    const query = StaffDueModel.find(
      this.buildBaseFilter(restaurantId, branchId, {
        staffProfileId: toObjectId(staffProfileId),
        status: { $in: ['unpaid', 'partial'] },
      }),
    ).sort({ incurredDate: -1 });

    return populateStaffDue(query) as Promise<IStaffDue[]>;
  }

  async updateDue(
    dueId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    updateData: Partial<IStaffDue>,
  ): Promise<IStaffDue | null> {
    const normalizedUpdate: Record<string, any> = { ...updateData };

    if (normalizedUpdate.totalAmount !== undefined) normalizedUpdate.totalAmount = roundMoney(normalizedUpdate.totalAmount);
    if (normalizedUpdate.amountPaid !== undefined) normalizedUpdate.amountPaid = roundMoney(normalizedUpdate.amountPaid);

    const query = StaffDueModel.findOneAndUpdate(
      this.buildBaseFilter(restaurantId, branchId, { _id: toObjectId(dueId) }),
      normalizedUpdate,
      { new: true, runValidators: true },
    );

    return populateStaffDue(query);
  }

  async getPayrollSummary(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    period: string,
  ): Promise<{
    totalPayable: number;
    paidCount: number;
    pendingCount: number;
    totalGross: number;
    totalDeductions: number;
    totalAdvanceDeduction: number;
    totalOtherDuesDeduction: number;
  }> {
    const [summary] = await SalaryPaymentModel.aggregate([
      {
        $match: this.buildBaseFilter(restaurantId, branchId, { period }),
      },
      {
        $group: {
          _id: null,
          totalPayable: { $sum: '$netPayable' },
          totalGross: { $sum: '$grossPay' },
          totalDeductions: { $sum: '$totalDeductions' },
          totalAdvanceDeduction: { $sum: '$advanceDeduction' },
          totalOtherDuesDeduction: { $sum: '$otherDuesDeduction' },
          paidCount: {
            $sum: { $cond: [{ $eq: ['$status', 'paid'] }, 1, 0] },
          },
          pendingCount: {
            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] },
          },
        },
      },
    ]);

    return {
      totalPayable: roundMoney(summary?.totalPayable || 0),
      paidCount: summary?.paidCount || 0,
      pendingCount: summary?.pendingCount || 0,
      totalGross: roundMoney(summary?.totalGross || 0),
      totalDeductions: roundMoney(summary?.totalDeductions || 0),
      totalAdvanceDeduction: roundMoney(summary?.totalAdvanceDeduction || 0),
      totalOtherDuesDeduction: roundMoney(summary?.totalOtherDuesDeduction || 0),
    };
  }
}

export default new PayrollRepository();