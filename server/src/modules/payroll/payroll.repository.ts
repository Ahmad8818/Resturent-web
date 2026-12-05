import { actorReferences, employeeReferences, employeeRecordFilter } from '../staff/workforceOwnership';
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

export async function payrollReferences(restaurantId: string | Types.ObjectId, branchId: string | Types.ObjectId, actors: string[]) {
  return [...employeeReferences(restaurantId, branchId), ...await actorReferences(restaurantId, branchId, actors)];
}

export class PayrollRepository {
  private async buildBaseFilter(restaurantId: string | Types.ObjectId, branchId: string | Types.ObjectId,
    additional: Record<string, unknown> = {}) {
    const profile = additional.staffProfileId;
    const staffId = typeof profile === 'string' || profile instanceof Types.ObjectId ? profile : undefined;
    return { ...await employeeRecordFilter(restaurantId, branchId, staffId), ...additional };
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

    return profile.populate(await payrollReferences(data.restaurantId, data.branchId, ['createdBy', 'updatedBy']));
  }

  async findByStaffId(
    staffProfileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<ISalaryProfile | null> {
    const query = SalaryProfileModel.findOne(
      await this.buildBaseFilter(restaurantId, branchId, {
        staffProfileId: toObjectId(staffProfileId),
      }),
    );
    return query.populate(await payrollReferences(restaurantId, branchId, ['createdBy', 'updatedBy']));
  }

  async findSalaryProfileById(
    profileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<ISalaryProfile | null> {
    const query = SalaryProfileModel.findOne(
      await this.buildBaseFilter(restaurantId, branchId, {
        _id: toObjectId(profileId),
      }),
    );
    return query.populate(await payrollReferences(restaurantId, branchId, ['createdBy', 'updatedBy']));
  }

  async findActiveSalaryProfiles(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<ISalaryProfile[]> {
    const query = SalaryProfileModel.find(
      await this.buildBaseFilter(restaurantId, branchId, { isActive: true }),
    ).sort({ createdAt: -1 });

    return query.populate(await payrollReferences(restaurantId, branchId, ['createdBy', 'updatedBy']));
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
    const filter: Record<string, any> = await this.buildBaseFilter(restaurantId, branchId, {});
    if (typeof isActive === 'boolean') filter.isActive = isActive;
    if (staffProfileId) filter.staffProfileId = toObjectId(staffProfileId);

    const [profiles, total] = await Promise.all([
      SalaryProfileModel.find(filter)
          .sort({ [sortBy]: sortOrder === 'asc' ? 1 : -1 })
          .skip(skip)
          .limit(limit).populate(await payrollReferences(restaurantId, branchId, ['createdBy', 'updatedBy'])),
      SalaryProfileModel.countDocuments(filter),
    ]);

    return {
      data: profiles,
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
      await this.buildBaseFilter(restaurantId, branchId, {
        _id: toObjectId(profileId),
      }),
      normalizedUpdate,
      { new: true, runValidators: true },
    );

    return query.populate(await payrollReferences(restaurantId, branchId, ['createdBy', 'updatedBy']));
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
      await this.buildBaseFilter(restaurantId, branchId, {
        staffProfileId: toObjectId(staffProfileId),
      }),
      normalizedUpdate,
      { new: true, runValidators: true },
    );

    return query.populate(await payrollReferences(restaurantId, branchId, ['createdBy', 'updatedBy']));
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

    return payment.populate(await payrollReferences(data.restaurantId, data.branchId, ['processedBy']));
  }

  async findPaymentById(
    paymentId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<ISalaryPayment | null> {
    const query = SalaryPaymentModel.findOne(
      await this.buildBaseFilter(restaurantId, branchId, { _id: toObjectId(paymentId) }),
    );
    return query.populate(await payrollReferences(restaurantId, branchId, ['processedBy']));
  }

  async findByStaffAndPeriod(
    staffProfileId: string | Types.ObjectId,
    period: string,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<ISalaryPayment | null> {
    const query = SalaryPaymentModel.findOne(
      await this.buildBaseFilter(restaurantId, branchId, {
        staffProfileId: toObjectId(staffProfileId),
        period,
      }),
    );
    return query.populate(await payrollReferences(restaurantId, branchId, ['processedBy']));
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
    const filter: Record<string, any> = await this.buildBaseFilter(restaurantId, branchId, {});
    if (status) filter.status = status;
    if (staffProfileId) filter.staffProfileId = toObjectId(staffProfileId);
    if (period) filter.period = period;

    const [payments, total] = await Promise.all([
      SalaryPaymentModel.find(filter)
          .sort({ [sortBy]: sortOrder === 'asc' ? 1 : -1 })
          .skip(skip)
          .limit(limit).populate(await payrollReferences(restaurantId, branchId, ['processedBy'])),
      SalaryPaymentModel.countDocuments(filter),
    ]);

    return {
      data: payments,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  }

  async findByStatus(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    status: string,
  ): Promise<ISalaryPayment[]> {
    const query = SalaryPaymentModel.find(await this.buildBaseFilter(restaurantId, branchId, { status })).sort({
      period: -1,
    });
    return query.populate(await payrollReferences(restaurantId, branchId, ['processedBy']));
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
      await this.buildBaseFilter(restaurantId, branchId, { _id: toObjectId(paymentId), status: { $ne: 'paid' } }),
      normalizedUpdate,
      { new: true, runValidators: true },
    );

    return query.populate(await payrollReferences(restaurantId, branchId, ['processedBy']));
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

    return advance.populate(await payrollReferences(data.restaurantId, data.branchId, ['reviewedBy']));
  }

  async findAdvanceById(
    advanceId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<IAdvancePayment | null> {
    const query = AdvancePaymentModel.findOne(
      await this.buildBaseFilter(restaurantId, branchId, { _id: toObjectId(advanceId) }),
    );
    return query.populate(await payrollReferences(restaurantId, branchId, ['reviewedBy']));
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
    const filter: Record<string, any> = await this.buildBaseFilter(restaurantId, branchId, {});
    if (status) filter.status = status;
    if (staffProfileId) filter.staffProfileId = toObjectId(staffProfileId);

    const [advances, total] = await Promise.all([
      AdvancePaymentModel.find(filter)
          .sort({ [sortBy]: sortOrder === 'asc' ? 1 : -1 })
          .skip(skip)
          .limit(limit).populate(await payrollReferences(restaurantId, branchId, ['reviewedBy'])),
      AdvancePaymentModel.countDocuments(filter),
    ]);

    return {
      data: advances,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  }

  async findPendingAdvances(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<IAdvancePayment[]> {
    const query = AdvancePaymentModel.find(
      await this.buildBaseFilter(restaurantId, branchId, { status: 'pending' }),
    ).sort({ requestDate: -1 });

    return query.populate(await payrollReferences(restaurantId, branchId, ['reviewedBy']));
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
      await this.buildBaseFilter(restaurantId, branchId, { _id: toObjectId(advanceId) }),
      normalizedUpdate,
      { new: true, runValidators: true },
    );

    return query.populate(await payrollReferences(restaurantId, branchId, ['reviewedBy']));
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

    return due.populate(await payrollReferences(data.restaurantId, data.branchId, ['createdBy']));
  }

  async findDueById(
    dueId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<IStaffDue | null> {
    const query = StaffDueModel.findOne(
      await this.buildBaseFilter(restaurantId, branchId, { _id: toObjectId(dueId) }),
    );
    return query.populate(await payrollReferences(restaurantId, branchId, ['createdBy']));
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
    const filter: Record<string, any> = await this.buildBaseFilter(restaurantId, branchId, {});
    if (status) filter.status = status;
    if (staffProfileId) filter.staffProfileId = toObjectId(staffProfileId);

    const [dues, total] = await Promise.all([
      StaffDueModel.find(filter)
          .sort({ [sortBy]: sortOrder === 'asc' ? 1 : -1 })
          .skip(skip)
          .limit(limit).populate(await payrollReferences(restaurantId, branchId, ['createdBy'])),
      StaffDueModel.countDocuments(filter),
    ]);

    return {
      data: dues,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  }

  async getStaffOutstandingDues(
    staffProfileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<IStaffDue[]> {
    const query = StaffDueModel.find(
      await this.buildBaseFilter(restaurantId, branchId, {
        staffProfileId: toObjectId(staffProfileId),
        status: { $in: ['unpaid', 'partial'] },
      }),
    ).sort({ incurredDate: -1 });

    return query.populate(await payrollReferences(restaurantId, branchId, ['createdBy']));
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
      await this.buildBaseFilter(restaurantId, branchId, { _id: toObjectId(dueId) }),
      normalizedUpdate,
      { new: true, runValidators: true },
    );

    return query.populate(await payrollReferences(restaurantId, branchId, ['createdBy']));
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
        $match: await this.buildBaseFilter(restaurantId, branchId, { period }),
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