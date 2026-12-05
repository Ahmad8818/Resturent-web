import { runTransactionWithRetry } from '../../utils/transaction';
import { requireEmployee } from '../staff/workforceOwnership';
import { Types } from 'mongoose';
import { calculatePayroll } from './payroll.engine';
import {
  ISalaryProfile,
  IAdvancePayment,
  IStaffDue,
  ISalaryPayment,
  AdvancePaymentModel,
  StaffDueModel,
  SalaryPaymentModel,
} from './payroll.model';
import payrollRepository, { PaginationOptions, payrollReferences } from './payroll.repository';
import AttendanceModel from '../attendance/attendance.model';
import AppError from '../../utils/AppError';

type AttendanceLike = {
  status?: string;
  lateMinutes?: number;
  overtimeMinutes?: number;
  netWorkingMinutes?: number;
  leaveType?: 'paid' | 'unpaid';
  isPaidLeave?: boolean;
  isLeavePaid?: boolean;
  isHolidayPaid?: boolean;
};

type AttendanceSummary = {
  daysPresent: number;
  daysAbsent: number;
  daysLate: number;
  daysHalfDay: number;
  paidLeaveDays: number;
  unpaidLeaveDays: number;
  holidayDays: number;
  sickDays: number;
  totalLateMinutes: number;
  totalOvertimeMinutes: number;
  totalNetWorkingMinutes: number;
};

function periodToRange(period: string) {
  const [yearStr, monthStr] = period.split('-');
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10) - 1;

  const start = new Date(Date.UTC(year, month, 1));
  const end = new Date(Date.UTC(year, month + 1, 0, 23, 59, 59, 999));

  return { year, monthIndex: month, start, end };
}

function daysInMonthUTC(year: number, monthIndex: number) {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
}

function roundMoney(value: number) {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? Number(n.toFixed(2)) : 0;
}

export class PayrollService {
  
  async createSalaryProfile(
    data: Partial<ISalaryProfile>,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    staffProfileId: string | Types.ObjectId,
    createdBy: string | Types.ObjectId,
  ): Promise<ISalaryProfile> {
    const staff = await requireEmployee(restaurantId, branchId, staffProfileId);

    const existing = await payrollRepository.findByStaffId(staffProfileId, restaurantId, branchId);
    if (existing) throw new AppError('Salary profile already exists for this staff', 400);

    return payrollRepository.createSalaryProfile({
      ...data,
      staffProfileId: new Types.ObjectId(staffProfileId),
      userId: staff.userId,
      restaurantId: new Types.ObjectId(restaurantId),
      branchId: new Types.ObjectId(branchId),
      baseAmount: roundMoney(Number(data.baseAmount || 0)),
      standardHoursPerDay: Number(data.standardHoursPerDay || 8),
      createdBy: new Types.ObjectId(createdBy),
    });
  }

  async getSalaryProfile(
    staffProfileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<ISalaryProfile> {
    const profile = await payrollRepository.findByStaffId(staffProfileId, restaurantId, branchId);
    if (!profile) throw new AppError('Salary profile not found', 404);
    return profile;
  }

  async getSalaryProfileById(
    profileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<ISalaryProfile> {
    const profile = await payrollRepository.findSalaryProfileById(profileId, restaurantId, branchId);
    if (!profile) throw new AppError('Salary profile not found', 404);
    return profile;
  }

  async listSalaryProfiles(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    options: PaginationOptions = {},
  ) {
    return payrollRepository.listSalaryProfiles(restaurantId, branchId, options);
  }

  async listAllActiveSalaryProfiles(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ) {
    return payrollRepository.findActiveSalaryProfiles(restaurantId, branchId);
  }

  async updateSalaryProfile(
    profileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    updateData: Partial<ISalaryProfile>,
    updatedBy: string | Types.ObjectId,
  ): Promise<ISalaryProfile> {
    const existing = await payrollRepository.findSalaryProfileById(profileId, restaurantId, branchId);
    if (!existing) throw new AppError('Salary profile not found', 404);

    const payload: Partial<ISalaryProfile> = {
      ...updateData,
      baseAmount:
        updateData.baseAmount === undefined ? undefined : roundMoney(Number(updateData.baseAmount || 0)),
      standardHoursPerDay:
        updateData.standardHoursPerDay === undefined
          ? undefined
          : Math.max(1, Math.round(Number(updateData.standardHoursPerDay || 8))),
      updatedBy: new Types.ObjectId(updatedBy),
    };

    delete (payload as any).staffProfileId;
    delete (payload as any).userId;
    delete (payload as any).restaurantId;
    delete (payload as any).branchId;
    delete (payload as any).createdBy;

    const updated = await payrollRepository.updateSalaryProfile(profileId, restaurantId, branchId, payload);
    if (!updated) throw new AppError('Failed to update salary profile', 500);

    return updated;
  }

  async requestAdvance(
    staffProfileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    amount: number,
    reason: string,
  ): Promise<IAdvancePayment> {
    if (amount <= 0) throw new AppError('Amount must be greater than 0', 400);
    if (reason.trim().length < 10) throw new AppError('Reason must be at least 10 characters', 400);

    const staff = await requireEmployee(restaurantId, branchId, staffProfileId);

    return payrollRepository.createAdvance({
      staffProfileId: new Types.ObjectId(staffProfileId),
      userId: staff.userId,
      restaurantId: new Types.ObjectId(restaurantId),
      branchId: new Types.ObjectId(branchId),
      amountRequested: roundMoney(amount),
      reason,
      requestDate: new Date(),
      status: 'pending',
      amountSettled: 0,
    });
  }

  async reviewAdvance(
    advanceId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    status: 'approved' | 'rejected',
    reviewedBy: string | Types.ObjectId,
    amountApproved?: number,
    monthlyDeduction?: number,
    rejectionReason?: string,
  ): Promise<IAdvancePayment> {
    const advance = await payrollRepository.findAdvanceById(advanceId, restaurantId, branchId);
    if (!advance) throw new AppError('Advance request not found', 404);

    if (advance.status !== 'pending') {
      throw new AppError(`Advance request is already ${advance.status}`, 400);
    }

    if (status === 'approved') {
      if (!amountApproved || amountApproved <= 0) {
        throw new AppError('Approved amount is required and must be greater than 0', 400);
      }
      if (amountApproved > advance.amountRequested) {
        throw new AppError('Approved amount cannot exceed requested amount', 400);
      }
    }

    if (status === 'rejected' && (!rejectionReason || rejectionReason.trim().length === 0)) {
      throw new AppError('Rejection reason is required', 400);
    }

    const updateData: any = {
      status,
      reviewedBy: new Types.ObjectId(reviewedBy),
      reviewedAt: new Date(),
    };

    if (status === 'approved') {
      updateData.amountApproved = roundMoney(amountApproved || 0);
      updateData.monthlyDeductionInstallment = roundMoney(monthlyDeduction || amountApproved || 0);
    }

    if (status === 'rejected') {
      updateData.rejectionReason = rejectionReason;
    }

    const updated = await payrollRepository.updateAdvance(advanceId, restaurantId, branchId, updateData);
    if (!updated) throw new AppError('Failed to review advance request', 500);

    return updated;
  }

  async getAdvanceById(
    advanceId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<IAdvancePayment> {
    const advance = await payrollRepository.findAdvanceById(advanceId, restaurantId, branchId);
    if (!advance) throw new AppError('Advance request not found', 404);
    return advance;
  }

  async getPendingAdvances(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<IAdvancePayment[]> {
    return payrollRepository.findPendingAdvances(restaurantId, branchId);
  }

  async listAdvances(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    options: PaginationOptions = {},
  ) {
    return payrollRepository.listAdvances(restaurantId, branchId, options);
  }

  async createStaffDue(
    staffProfileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    dueType: string,
    description: string,
    amount: number,
    createdBy: string | Types.ObjectId,
  ): Promise<IStaffDue> {
    if (amount <= 0) throw new AppError('Amount must be greater than 0', 400);

    const staff = await requireEmployee(restaurantId, branchId, staffProfileId);

    return payrollRepository.createDue({
      staffProfileId: new Types.ObjectId(staffProfileId),
      userId: staff.userId,
      restaurantId: new Types.ObjectId(restaurantId),
      branchId: new Types.ObjectId(branchId),
      dueType: dueType as any,
      description,
      totalAmount: roundMoney(amount),
      amountPaid: 0,
      status: 'unpaid',
      incurredDate: new Date(),
      createdBy: new Types.ObjectId(createdBy),
    });
  }

  async getStaffOutstandingDues(
    staffProfileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<IStaffDue[]> {
    return payrollRepository.getStaffOutstandingDues(staffProfileId, restaurantId, branchId);
  }

  async listDues(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    options: PaginationOptions = {},
  ) {
    return payrollRepository.listDues(restaurantId, branchId, options);
  }

  async getDueById(
    dueId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<IStaffDue> {
    const due = await payrollRepository.findDueById(dueId, restaurantId, branchId);
    if (!due) throw new AppError('Due not found', 404);
    return due;
  }

  async recordDuePayment(
    dueId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    amountPaid: number,
  ): Promise<IStaffDue> {
    const due = await payrollRepository.findDueById(dueId, restaurantId, branchId);
    if (!due) throw new AppError('Due not found', 404);

    if (due.status === 'paid') throw new AppError('Due is already paid', 400);
    if (amountPaid <= 0) throw new AppError('Amount paid must be greater than 0', 400);

    const newAmountPaid = roundMoney(due.amountPaid + amountPaid);
    const newStatus = newAmountPaid >= due.totalAmount ? 'paid' : newAmountPaid > 0 ? 'partial' : 'unpaid';

    const updated = await payrollRepository.updateDue(dueId, restaurantId, branchId, {
      amountPaid: newAmountPaid,
      status: newStatus as any,
    });

    if (!updated) throw new AppError('Failed to update due payment', 500);
    return updated;
  }

  private async getAttendanceSummary(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    staffProfileId: string | Types.ObjectId,
    userId: Types.ObjectId,
    startDate: Date,
    endDate: Date,
  ): Promise<AttendanceSummary> {
    const attendances = await AttendanceModel.find({
      restaurantId: new Types.ObjectId(restaurantId),
      branchId: new Types.ObjectId(branchId),
      staffProfileId: new Types.ObjectId(staffProfileId),
      userId,
      date: { $gte: startDate, $lte: endDate },
    }).lean<AttendanceLike[]>();

    return attendances.reduce<AttendanceSummary>(
      (acc, record) => {
        const status = String(record.status || '').toLowerCase();
        const isPaidLeave =
          record.leaveType === 'paid' ||
          record.isPaidLeave === true ||
          record.isLeavePaid === true ||
          (status === 'on_leave' && record.leaveType !== 'unpaid');

        if (status === 'present') acc.daysPresent += 1;
        if (status === 'late') {
          acc.daysPresent += 1;
          acc.daysLate += 1;
        }
        if (status === 'absent') acc.daysAbsent += 1;
        if (status === 'half_day') acc.daysHalfDay += 1;
        if (status === 'holiday') acc.holidayDays += 1;
        if (status === 'sick') acc.sickDays += 1;

        if (status === 'on_leave') {
          if (isPaidLeave) acc.paidLeaveDays += 1;
          else acc.unpaidLeaveDays += 1;
        }

        acc.totalLateMinutes += Number(record.lateMinutes || 0);
        acc.totalOvertimeMinutes += Number(record.overtimeMinutes || 0);
        acc.totalNetWorkingMinutes += Number(record.netWorkingMinutes || 0);

        return acc;
      },
      {
        daysPresent: 0,
        daysAbsent: 0,
        daysLate: 0,
        daysHalfDay: 0,
        paidLeaveDays: 0,
        unpaidLeaveDays: 0,
        holidayDays: 0,
        sickDays: 0,
        totalLateMinutes: 0,
        totalOvertimeMinutes: 0,
        totalNetWorkingMinutes: 0,
      },
    );
  }

  async generatePayroll(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    period: string,
    processedBy: string | Types.ObjectId,
    specificStaffId?: string | Types.ObjectId,
  ): Promise<ISalaryPayment[]> {
    if (!/^\d{4}-\d{2}$/.test(period)) {
      throw new AppError('Period must be in YYYY-MM format', 400);
    }

    const { year, monthIndex, start, end } = periodToRange(period);
    const workingDaysInPeriod = daysInMonthUTC(year, monthIndex);

    const profiles = await payrollRepository.listAllActiveSalaryProfiles(restaurantId, branchId);
    const results: ISalaryPayment[] = [];

    for (const profile of profiles) {
      if (!profile.staffProfileId || !profile.userId) throw new AppError('Payroll staff ownership mismatch.', 409);
      const staffId = profile.staffProfileId._id;
      const userId = profile.userId._id;
      if (specificStaffId && staffId.toString() !== specificStaffId.toString()) continue;

      const existing = await payrollRepository.findByStaffAndPeriod(
        staffId,
        period,
        restaurantId,
        branchId,
      );

      if (existing?.status === 'paid') {
        results.push(existing);
        continue;
      }

      const summary = await this.getAttendanceSummary(
        restaurantId,
        branchId,
        staffId,
        userId,
        start,
        end,
      );

      const advances = await AdvancePaymentModel.find({
        restaurantId: new Types.ObjectId(restaurantId),
        branchId: new Types.ObjectId(branchId),
        staffProfileId: staffId,
        userId,
        status: { $in: ['approved', 'paid_out'] },
      }).lean();

      const dues = await StaffDueModel.find({
        restaurantId: new Types.ObjectId(restaurantId),
        branchId: new Types.ObjectId(branchId),
        staffProfileId: staffId,
        userId,
        status: { $in: ['unpaid', 'partial'] },
      }).lean();

      const advanceDeduction = roundMoney(
        advances.reduce((sum, item) => {
          const approved = Number(item.amountApproved || item.amountRequested || 0);
          const settled = Number(item.amountSettled || 0);
          const remaining = Math.max(0, approved - settled);
          const installment = Number(item.monthlyDeductionInstallment || remaining || 0);
          return sum + Math.min(remaining, installment || remaining);
        }, 0),
      );

      const otherDuesDeduction = roundMoney(
        dues.reduce(
          (sum, item) => sum + Math.max(0, Number(item.totalAmount || 0) - Number(item.amountPaid || 0)),
          0,
        ),
      );

      const calc = calculatePayroll({
        baseAmount: Number(profile.baseAmount || 0),
        bonus: 0,
        standardHoursPerDay: Number(profile.standardHoursPerDay || 8),
        salaryType: profile.salaryType,
        workingDaysInPeriod,
        daysPresent: summary.daysPresent,
        daysAbsent: summary.daysAbsent,
        daysLate: summary.daysLate,
        daysHalfDay: summary.daysHalfDay,
        paidLeaveDays: summary.paidLeaveDays,
        unpaidLeaveDays: summary.unpaidLeaveDays,
        holidayDays: summary.holidayDays,
        sickDays: summary.sickDays,
        totalLateMinutes: summary.totalLateMinutes,
        totalOvertimeMinutes: summary.totalOvertimeMinutes,
        totalNetWorkingMinutes: summary.totalNetWorkingMinutes,
        advanceDeduction,
        otherDuesDeduction,
        sickLeavePaid: false,
      });

      const earnings = {
        basePay: roundMoney(calc.calculatedBase),
        bonus: 0,
        overtimeBonus: roundMoney(calc.overtimeBonus),
        grossPay: roundMoney(calc.grossPay),
      };

      const deductions = {
        absentDeduction: roundMoney(calc.absentDeduction),
        halfDayDeduction: roundMoney(calc.halfDayDeduction),
        unpaidLeaveDeduction: roundMoney(calc.unpaidLeaveDeduction),
        sickLeaveDeduction: roundMoney(calc.sickLeaveDeduction),
        latePenalty: roundMoney(calc.latePenalty),
        advanceDeduction: roundMoney(advanceDeduction),
        otherDuesDeduction: roundMoney(otherDuesDeduction),
        totalDeductions: roundMoney(calc.totalDeductions),
      };

      const netSalary = roundMoney(calc.netPayable);

      const payload = {
        staffProfileId: staffId,
        userId,
        restaurantId: new Types.ObjectId(restaurantId),
        branchId: new Types.ObjectId(branchId),
        period,
        periodStart: start,
        periodEnd: end,
        salaryType: profile.salaryType,

        baseAmount: roundMoney(profile.baseAmount),
        calculatedBase: roundMoney(calc.calculatedBase),
        bonus: 0,
        dailyRate: roundMoney(calc.dailyRate),
        hourlyRate: roundMoney(calc.hourlyRate),

        daysPresent: summary.daysPresent,
        daysAbsent: summary.daysAbsent,
        daysLate: summary.daysLate,
        daysHalfDay: summary.daysHalfDay,
        paidLeaveDays: summary.paidLeaveDays,
        unpaidLeaveDays: summary.unpaidLeaveDays,
        holidayDays: summary.holidayDays,
        sickDays: summary.sickDays,

        totalLateMinutes: roundMoney(summary.totalLateMinutes),
        totalOvertimeMinutes: roundMoney(summary.totalOvertimeMinutes),
        totalNetWorkingMinutes: roundMoney(summary.totalNetWorkingMinutes),

        absentDeduction: deductions.absentDeduction,
        halfDayDeduction: deductions.halfDayDeduction,
        unpaidLeaveDeduction: deductions.unpaidLeaveDeduction,
        sickLeaveDeduction: deductions.sickLeaveDeduction,
        latePenalty: deductions.latePenalty,
        overtimeBonus: roundMoney(calc.overtimeBonus),

        advanceDeduction: deductions.advanceDeduction,
        otherDuesDeduction: deductions.otherDuesDeduction,

        grossPay: earnings.grossPay,
        totalDeductions: deductions.totalDeductions,
        netPayable: netSalary,

        calculationSnapshot: {
          summary,
          calc,
          earnings,
          deductions,
          netSalary,
          attendancePolicy: {
            sickLeavePaid: false,
          },
        },

        paymentMethod: profile.paymentMethod,
        status: 'pending' as const,
        processedBy: new Types.ObjectId(processedBy),
      };

      const paymentRecord = existing
        ? await payrollRepository.updatePayment(existing._id, restaurantId, branchId, payload as any)
        : await payrollRepository.createPayment(payload as any);

      if (!paymentRecord) throw new AppError('Failed to create payroll record', 500);

      results.push(paymentRecord);
    }

    return results;
  }

  async getPayrollSummary(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    period: string,
  ) {
    return payrollRepository.getPayrollSummary(restaurantId, branchId, period);
  }

  async listPayments(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    options: PaginationOptions = {},
  ) {
    return payrollRepository.listPayments(restaurantId, branchId, options);
  }

  async getPaymentById(
    paymentId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<ISalaryPayment> {
    const payment = await payrollRepository.findPaymentById(paymentId, restaurantId, branchId);
    if (!payment) throw new AppError('Payment not found', 404);
    return payment;
  }

  async markPaymentAsPaid(
    paymentId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    referenceNumber?: string,
  ): Promise<ISalaryPayment> {
    return runTransactionWithRetry(async session => {
      const scope = { restaurantId, branchId };
      const updated = await SalaryPaymentModel.findOneAndUpdate(
        { _id: paymentId, ...scope, status: { $in: ['pending', 'processing'] } },
        { $set: { status: 'paid', paymentDate: new Date(), referenceNumber } },
        { new: true, session, runValidators: true },
      );
      if (!updated) {
        if (!await SalaryPaymentModel.exists({ _id: paymentId, ...scope }).session(session)) throw new AppError('Payment not found.', 404);
        throw new AppError('Payment is no longer awaiting settlement.', 409);
      }
      const staff = await requireEmployee(restaurantId, branchId, updated.staffProfileId, session);
      if (!staff.userId.equals(updated.userId)) throw new AppError('Payroll staff ownership mismatch.', 409);

      if (updated.advanceDeduction > 0) {
        const advances = await AdvancePaymentModel.find({
          restaurantId: new Types.ObjectId(restaurantId),
          branchId: new Types.ObjectId(branchId),
          staffProfileId: updated.staffProfileId,
          userId: updated.userId,
          status: { $in: ['approved', 'paid_out'] },
        }).sort({ requestDate: 1, _id: 1 }).session(session);

        let remainingToDeduct = updated.advanceDeduction;
        for (const advance of advances) {
          if (remainingToDeduct <= 0) break;

          const approved = Number(advance.amountApproved || advance.amountRequested || 0);
          const settled = Number(advance.amountSettled || 0);
          const outstanding = Math.max(0, approved - settled);

          if (outstanding > 0) {
            const installment = Number(advance.monthlyDeductionInstallment || outstanding || 0);
            const toDeduct = Math.min(outstanding, installment, remainingToDeduct);

            if (toDeduct > 0) {
              advance.amountSettled = roundMoney(settled + toDeduct);
              if (advance.amountSettled >= approved) advance.status = 'settled';
              await advance.save({ session });
              remainingToDeduct = roundMoney(remainingToDeduct - toDeduct);
            }
          }
        }
        if (remainingToDeduct > 0) throw new AppError('Outstanding deductions changed. Recalculate payroll.', 409);
      }

      if (updated.otherDuesDeduction > 0) {
        const dues = await StaffDueModel.find({
          restaurantId: new Types.ObjectId(restaurantId),
          branchId: new Types.ObjectId(branchId),
          staffProfileId: updated.staffProfileId,
          userId: updated.userId,
          status: { $in: ['unpaid', 'partial'] },
        }).sort({ incurredDate: 1, _id: 1 }).session(session);

        let remainingToDeduct = updated.otherDuesDeduction;
        for (const due of dues) {
          if (remainingToDeduct <= 0) break;

          const outstanding = Math.max(0, Number(due.totalAmount || 0) - Number(due.amountPaid || 0));
          if (outstanding > 0) {
            const toDeduct = Math.min(outstanding, remainingToDeduct);
            if (toDeduct > 0) {
              due.amountPaid = roundMoney(due.amountPaid + toDeduct);
              due.status = due.amountPaid >= due.totalAmount ? 'paid' : 'partial';
              await due.save({ session });
              remainingToDeduct = roundMoney(remainingToDeduct - toDeduct);
            }
          }
        }
        if (remainingToDeduct > 0) throw new AppError('Outstanding deductions changed. Recalculate payroll.', 409);
      }

      await updated.populate(await payrollReferences(restaurantId, branchId, ['processedBy']));
      return updated;
    });
  }
}

export const payrollService = new PayrollService();