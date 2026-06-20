// import { Types } from 'mongoose';
// import { ISalaryProfile, IAdvancePayment, IStaffDue, ISalaryPayment } from './payroll.model';
// import payrollRepository, { PaginationOptions } from './payroll.repository';
// import StaffProfileModel from '../staff/staff.model';
// import AttendanceModel from '../attendance/attendance.model';
// import { calculatePayroll, PayrollInput } from './payroll.engine';
// import AppError from '../../utils/AppError';

// /**
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * PAYROLL SERVICE - Business Logic Layer
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * 
//  * Implements business logic for payroll management.
//  * - Salary profile creation and management
//  * - Advance payment requests and approvals
//  * - Staff dues tracking
//  * - Payroll generation using payroll engine
//  * 
//  * All operations delegate to PayrollRepository for data access.
//  */

// export class PayrollService {
//     /**
//      * Create salary profile for staff
//      */
//     async createSalaryProfile(
//         data: Partial<ISalaryProfile>,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         staffProfileId: string | Types.ObjectId,
//         userId: string | Types.ObjectId,
//         createdBy: string | Types.ObjectId
//     ): Promise<ISalaryProfile> {
//         // Verify staff exists
//         const staff = await StaffProfileModel.findById(staffProfileId);
//         if (!staff) {
//             throw new AppError('Staff profile not found', 404);
//         }

//         // Check if profile already exists
//         const existing = await payrollRepository.findByStaffId(
//             staffProfileId,
//             restaurantId,
//             branchId
//         );
//         if (existing) {
//             throw new AppError('Salary profile already exists for this staff', 400);
//         }

//         return payrollRepository.createSalaryProfile({
//             ...data,
//             staffProfileId: new Types.ObjectId(staffProfileId),
//             userId: new Types.ObjectId(userId),
//             restaurantId: new Types.ObjectId(restaurantId),
//             branchId: new Types.ObjectId(branchId),
//             createdBy: new Types.ObjectId(createdBy),
//         });
//     }

//     /**
//      * Get salary profile for staff
//      */
//     async getSalaryProfile(
//         staffProfileId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId
//     ): Promise<ISalaryProfile> {
//         const profile = await payrollRepository.findByStaffId(
//             staffProfileId,
//             restaurantId,
//             branchId
//         );
//         if (!profile) {
//             throw new AppError('Salary profile not found', 404);
//         }
//         return profile;
//     }

//     /**
//      * List salary profiles with pagination
//      */
//     async listSalaryProfiles(
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         options: PaginationOptions = {}
//     ) {
//         return payrollRepository.listSalaryProfiles(restaurantId, branchId, options);
//     }

//     /**
//      * Update salary profile
//      */
//     async updateSalaryProfile(
//         staffProfileId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         updateData: Partial<ISalaryProfile>,
//         updatedBy: string | Types.ObjectId
//     ): Promise<ISalaryProfile> {
//         // Verify profile exists
//         await this.getSalaryProfile(staffProfileId, restaurantId, branchId);

//         const updated = await payrollRepository.updateSalaryProfile(
//             staffProfileId,
//             restaurantId,
//             branchId,
//             {
//                 ...updateData,
//                 updatedBy: new Types.ObjectId(updatedBy),
//             }
//         );

//         if (!updated) {
//             throw new AppError('Failed to update salary profile', 500);
//         }

//         return updated;
//     }

//     // ─── ADVANCE PAYMENT ───────────────────────────────────────────────────────

//     /**
//      * Request advance payment
//      */
//     async requestAdvance(
//         staffProfileId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         amount: number,
//         reason: string,
//         userId: string | Types.ObjectId
//     ): Promise<IAdvancePayment> {
//         if (amount <= 0) {
//             throw new AppError('Amount must be greater than 0', 400);
//         }

//         if (reason.trim().length < 10) {
//             throw new AppError('Reason must be at least 10 characters', 400);
//         }

//         return payrollRepository.createAdvance({
//             staffProfileId: new Types.ObjectId(staffProfileId),
//             userId: new Types.ObjectId(userId),
//             restaurantId: new Types.ObjectId(restaurantId),
//             branchId: new Types.ObjectId(branchId),
//             amountRequested: amount,
//             reason,
//             requestDate: new Date(),
//             status: 'pending',
//         });
//     }

//     /**
//      * Review advance request (approve/reject)
//      */
//     async reviewAdvance(
//         advanceId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         status: 'approved' | 'rejected',
//         reviewedBy: string | Types.ObjectId,
//         amountApproved?: number,
//         monthlyDeduction?: number,
//         rejectionReason?: string
//     ): Promise<IAdvancePayment> {
//         const advance = await payrollRepository.findAdvanceById(
//             advanceId,
//             restaurantId,
//             branchId
//         );
//         if (!advance) {
//             throw new AppError('Advance request not found', 404);
//         }

//         if (advance.status !== 'pending') {
//             throw new AppError(`Advance request is already ${advance.status}`, 400);
//         }

//         if (status === 'approved') {
//             if (!amountApproved || amountApproved <= 0) {
//                 throw new AppError('Approved amount is required and must be greater than 0', 400);
//             }
//             if (amountApproved > advance.amountRequested) {
//                 throw new AppError(
//                     'Approved amount cannot exceed requested amount',
//                     400
//                 );
//             }
//         }

//         if (status === 'rejected') {
//             if (!rejectionReason || rejectionReason.trim().length === 0) {
//                 throw new AppError('Rejection reason is required', 400);
//             }
//         }

//         const updateData: any = {
//             status,
//             reviewedBy: new Types.ObjectId(reviewedBy),
//             reviewedAt: new Date(),
//         };

//         if (status === 'approved') {
//             updateData.amountApproved = amountApproved;
//             updateData.monthlyDeductionInstallment = monthlyDeduction || amountApproved;
//         }

//         if (status === 'rejected') {
//             updateData.rejectionReason = rejectionReason;
//         }

//         const updated = await payrollRepository.updateAdvance(
//             advanceId,
//             restaurantId,
//             branchId,
//             updateData
//         );

//         if (!updated) {
//             throw new AppError('Failed to review advance request', 500);
//         }

//         return updated;
//     }

//     /**
//      * Get pending advance requests
//      */
//     async getPendingAdvances(
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId
//     ): Promise<IAdvancePayment[]> {
//         return payrollRepository.findPendingAdvances(restaurantId, branchId);
//     }

//     /**
//      * List advance requests with pagination
//      */
//     async listAdvances(
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         options: PaginationOptions = {}
//     ) {
//         return payrollRepository.listAdvances(restaurantId, branchId, options);
//     }

//     // ─── STAFF DUE ─────────────────────────────────────────────────────────────

//     /**
//      * Create staff due
//      */
//     async createStaffDue(
//         staffProfileId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         dueType: string,
//         description: string,
//         amount: number,
//         createdBy: string | Types.ObjectId,
//         userId: string | Types.ObjectId
//     ): Promise<IStaffDue> {
//         if (amount <= 0) {
//             throw new AppError('Amount must be greater than 0', 400);
//         }

//         return payrollRepository.createDue({
//             staffProfileId: new Types.ObjectId(staffProfileId),
//             userId: new Types.ObjectId(userId),
//             restaurantId: new Types.ObjectId(restaurantId),
//             branchId: new Types.ObjectId(branchId),
//             dueType: dueType as any,
//             description,
//             totalAmount: amount,
//             amountPaid: 0,
//             status: 'unpaid',
//             incurredDate: new Date(),
//             createdBy: new Types.ObjectId(createdBy),
//         });
//     }

//     /**
//      * Get outstanding dues for staff
//      */
//     async getStaffOutstandingDues(
//         staffProfileId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId
//     ): Promise<IStaffDue[]> {
//         return payrollRepository.getStaffOutstandingDues(
//             staffProfileId,
//             restaurantId,
//             branchId
//         );
//     }

//     /**
//      * List staff dues with pagination
//      */
//     async listDues(
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         options: PaginationOptions = {}
//     ) {
//         return payrollRepository.listDues(restaurantId, branchId, options);
//     }

//     /**
//      * Update due payment
//      */
//     async recordDuePayment(
//         dueId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         amountPaid: number
//     ): Promise<IStaffDue> {
//         const due = await payrollRepository.findDueById(dueId, restaurantId, branchId);
//         if (!due) {
//             throw new AppError('Due not found', 404);
//         }

//         if (due.status === 'paid') {
//             throw new AppError('Due is already paid', 400);
//         }

//         if (amountPaid <= 0) {
//             throw new AppError('Amount paid must be greater than 0', 400);
//         }

//         const newAmountPaid = due.amountPaid + amountPaid;
//         const newStatus =
//             newAmountPaid >= due.totalAmount
//                 ? 'paid'
//                 : newAmountPaid > 0
//                 ? 'partial'
//                 : 'unpaid';

//         const updated = await payrollRepository.updateDue(dueId, restaurantId, branchId, {
//             amountPaid: newAmountPaid,
//             status: newStatus as any,
//         });

//         if (!updated) {
//             throw new AppError('Failed to update due payment', 500);
//         }

//         return updated;
//     }

//     // ─── PAYROLL GENERATION ────────────────────────────────────────────────────

//     /**
//      * Generate payroll for period
//      */
//     async generatePayroll(
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         period: string,
//         processedBy: string | Types.ObjectId,
//         specificStaffId?: string | Types.ObjectId
//     ): Promise<ISalaryPayment[]> {
//         // Validate period format (YYYY-MM)
//         if (!/^\d{4}-\d{2}$/.test(period)) {
//             throw new AppError('Period must be in YYYY-MM format', 400);
//         }

//         const [yearStr, monthStr] = period.split('-');
//         const year = parseInt(yearStr, 10);
//         const month = parseInt(monthStr, 10) - 1;

//         const startDate = new Date(Date.UTC(year, month, 1));
//         const endDate = new Date(Date.UTC(year, month + 1, 0, 23, 59, 59));

//         // Get salary profiles
//         const profiles = await payrollRepository.listSalaryProfiles(restaurantId, branchId);

//         const results: ISalaryPayment[] = [];

//         for (const profileData of profiles.data) {
//             if (specificStaffId && profileData.staffProfileId.toString() !== specificStaffId.toString()) {
//                 continue;
//             }

//             // Check if already paid
//             const existing = await payrollRepository.findByStaffAndPeriod(
//                 profileData.staffProfileId,
//                 period,
//                 restaurantId,
//                 branchId
//             );

//             if (existing && existing.status === 'paid') {
//                 continue; // Skip paid
//             }

//             // 1. Get Attendance Stats
//             const attendances = await AttendanceModel.find({
//                 restaurantId: new Types.ObjectId(restaurantId),
//                 staffProfileId: profileData.staffProfileId,
//                 date: { $gte: startDate, $lte: endDate },
//             });

//             const daysPresent = attendances.filter((a) =>
//                 ['present', 'late'].includes(a.status)
//             ).length;
//             const daysAbsent = attendances.filter((a) => a.status === 'absent').length;
//             const daysLate = attendances.filter((a) => a.status === 'late').length;
//             const totalLateMinutes = attendances.reduce(
//                 (sum, a) => sum + (a.lateMinutes || 0),
//                 0
//             );
//             const totalOvertimeMinutes = attendances.reduce(
//                 (sum, a) => sum + (a.overtimeMinutes || 0),
//                 0
//             );

//             // 2. Calculate deductions
//             let advanceDeduction = 0;
//             let otherDuesDeduction = 0;

//             // 3. Engine Calculation
//             const input: PayrollInput = {
//                 baseAmount: profileData.baseAmount,
//                 bonus: 0,
//                 standardHoursPerDay: profileData.standardHoursPerDay,
//                 salaryType: profileData.salaryType,
//                 workingDaysInPeriod: endDate.getUTCDate(),
//                 daysPresent,
//                 daysAbsent,
//                 daysLate,
//                 totalLateMinutes,
//                 totalOvertimeMinutes,
//                 advanceDeduction,
//                 otherDuesDeduction,
//             };

//             const calc = calculatePayroll(input);

//             // 4. Create or update payment record
//             const paymentRecord =
//                 (await payrollRepository.findByStaffAndPeriod(
//                     profileData.staffProfileId,
//                     period,
//                     restaurantId,
//                     branchId
//                 )) ||
//                 (await payrollRepository.createPayment({
//                     staffProfileId: profileData.staffProfileId,
//                     userId: profileData.userId,
//                     restaurantId: new Types.ObjectId(restaurantId),
//                     branchId: new Types.ObjectId(branchId),
//                     period,
//                     salaryType: profileData.salaryType,
//                     baseAmount: calc.calculatedBase,
//                     bonus: calc.overtimeBonus,
//                     absentDeduction: calc.absentDeduction,
//                     latePenalty: calc.latePenalty,
//                     advanceDeduction,
//                     otherDuesDeduction,
//                     netPayable: calc.netPayable,
//                     paymentMethod: profileData.paymentMethod,
//                     status: 'pending',
//                     processedBy: new Types.ObjectId(processedBy),
//                 }));

//             results.push(paymentRecord);
//         }

//         return results;
//     }

//     /**
//      * Get payroll summary for period
//      */
//     async getPayrollSummary(
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         period: string
//     ) {
//         return payrollRepository.getPayrollSummary(restaurantId, branchId, period);
//     }

//     /**
//      * List salary payments with pagination
//      */
//     async listPayments(
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         options: PaginationOptions = {}
//     ) {
//         return payrollRepository.listPayments(restaurantId, branchId, options);
//     }

//     /**
//      * Get payment by ID
//      */
//     async getPaymentById(
//         paymentId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId
//     ): Promise<ISalaryPayment> {
//         const payment = await payrollRepository.findPaymentById(
//             paymentId,
//             restaurantId,
//             branchId
//         );
//         if (!payment) {
//             throw new AppError('Payment not found', 404);
//         }
//         return payment;
//     }

//     /**
//      * Mark payment as paid
//      */
//     async markPaymentAsPaid(
//         paymentId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         referenceNumber?: string
//     ): Promise<ISalaryPayment> {
//         const payment = await this.getPaymentById(paymentId, restaurantId, branchId);

//         if (payment.status === 'paid') {
//             throw new AppError('Payment is already marked as paid', 400);
//         }

//         const updated = await payrollRepository.updatePayment(
//             paymentId,
//             restaurantId,
//             branchId,
//             {
//                 status: 'paid',
//                 paymentDate: new Date(),
//                 referenceNumber,
//             }
//         );

//         if (!updated) {
//             throw new AppError('Failed to mark payment as paid', 500);
//         }

//         return updated;
//     }
// }

// export const payrollService = new PayrollService();


import { Types } from 'mongoose';
import { calculatePayroll, PayrollInput } from './payroll.engine';
import {
  ISalaryProfile,
  IAdvancePayment,
  IStaffDue,
  ISalaryPayment,
  SalaryPaymentModel,
  AdvancePaymentModel,
  StaffDueModel,
} from './payroll.model';
import payrollRepository, { PaginationOptions } from './payroll.repository';
import StaffProfileModel from '../staff/staff.model';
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

  return { year, monthIndex: month, start, end, monthNumber: month + 1 };
}

function daysInMonthUTC(year: number, monthIndex: number) {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
}

function toMoney(value: number) {
  return Number(value.toFixed(2));
}

export class PayrollService {
  async createSalaryProfile(
    data: Partial<ISalaryProfile>,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    staffProfileId: string | Types.ObjectId,
    userId: string | Types.ObjectId,
    createdBy: string | Types.ObjectId,
  ): Promise<ISalaryProfile> {
    const staff = await StaffProfileModel.findOne({
      _id: staffProfileId,
      restaurantId,
      branchId,
    });

    if (!staff) {
      throw new AppError('Staff profile not found', 404);
    }

    const existing = await payrollRepository.findByStaffId(staffProfileId, restaurantId, branchId);
    if (existing) {
      throw new AppError('Salary profile already exists for this staff', 400);
    }

    return payrollRepository.createSalaryProfile({
      ...data,
      staffProfileId: new Types.ObjectId(staffProfileId),
      userId: new Types.ObjectId(userId),
      restaurantId: new Types.ObjectId(restaurantId),
      branchId: new Types.ObjectId(branchId),
      createdBy: new Types.ObjectId(createdBy),
    });
  }

  async getSalaryProfile(
    staffProfileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
  ): Promise<ISalaryProfile> {
    const profile = await payrollRepository.findByStaffId(staffProfileId, restaurantId, branchId);
    if (!profile) {
      throw new AppError('Salary profile not found', 404);
    }
    return profile;
  }

  async listSalaryProfiles(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    options: PaginationOptions = {},
  ) {
    return payrollRepository.listSalaryProfiles(restaurantId, branchId, options);
  }

  async updateSalaryProfile(
    staffProfileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    updateData: Partial<ISalaryProfile>,
    updatedBy: string | Types.ObjectId,
  ): Promise<ISalaryProfile> {
    await this.getSalaryProfile(staffProfileId, restaurantId, branchId);

    const updated = await payrollRepository.updateSalaryProfile(
      staffProfileId,
      restaurantId,
      branchId,
      { ...updateData, updatedBy: new Types.ObjectId(updatedBy) },
    );

    if (!updated) {
      throw new AppError('Failed to update salary profile', 500);
    }

    return updated;
  }

  async requestAdvance(
    staffProfileId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    amount: number,
    reason: string,
    userId: string | Types.ObjectId,
  ): Promise<IAdvancePayment> {
    if (amount <= 0) {
      throw new AppError('Amount must be greater than 0', 400);
    }

    if (reason.trim().length < 10) {
      throw new AppError('Reason must be at least 10 characters', 400);
    }

    return payrollRepository.createAdvance({
      staffProfileId: new Types.ObjectId(staffProfileId),
      userId: new Types.ObjectId(userId),
      restaurantId: new Types.ObjectId(restaurantId),
      branchId: new Types.ObjectId(branchId),
      amountRequested: amount,
      reason,
      requestDate: new Date(),
      status: 'pending',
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
    if (!advance) {
      throw new AppError('Advance request not found', 404);
    }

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

    if (status === 'rejected') {
      if (!rejectionReason || rejectionReason.trim().length === 0) {
        throw new AppError('Rejection reason is required', 400);
      }
    }

    const updateData: any = {
      status,
      reviewedBy: new Types.ObjectId(reviewedBy),
      reviewedAt: new Date(),
    };

    if (status === 'approved') {
      updateData.amountApproved = amountApproved;
      updateData.monthlyDeductionInstallment = monthlyDeduction || amountApproved;
    }

    if (status === 'rejected') {
      updateData.rejectionReason = rejectionReason;
    }

    const updated = await payrollRepository.updateAdvance(advanceId, restaurantId, branchId, updateData);

    if (!updated) {
      throw new AppError('Failed to review advance request', 500);
    }

    return updated;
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
    userId: string | Types.ObjectId,
  ): Promise<IStaffDue> {
    if (amount <= 0) {
      throw new AppError('Amount must be greater than 0', 400);
    }

    return payrollRepository.createDue({
      staffProfileId: new Types.ObjectId(staffProfileId),
      userId: new Types.ObjectId(userId),
      restaurantId: new Types.ObjectId(restaurantId),
      branchId: new Types.ObjectId(branchId),
      dueType: dueType as any,
      description,
      totalAmount: amount,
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

  async recordDuePayment(
    dueId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    amountPaid: number,
  ): Promise<IStaffDue> {
    const due = await payrollRepository.findDueById(dueId, restaurantId, branchId);
    if (!due) {
      throw new AppError('Due not found', 404);
    }

    if (due.status === 'paid') {
      throw new AppError('Due is already paid', 400);
    }

    if (amountPaid <= 0) {
      throw new AppError('Amount paid must be greater than 0', 400);
    }

    const newAmountPaid = due.amountPaid + amountPaid;
    const newStatus =
      newAmountPaid >= due.totalAmount
        ? 'paid'
        : newAmountPaid > 0
          ? 'partial'
          : 'unpaid';

    const updated = await payrollRepository.updateDue(dueId, restaurantId, branchId, {
      amountPaid: newAmountPaid,
      status: newStatus as any,
    });

    if (!updated) {
      throw new AppError('Failed to update due payment', 500);
    }

    return updated;
  }

  private async getAttendanceSummary(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    staffProfileId: string | Types.ObjectId,
    startDate: Date,
    endDate: Date,
  ): Promise<AttendanceSummary> {
    const attendances = await AttendanceModel.find({
      restaurantId: new Types.ObjectId(restaurantId),
      branchId: new Types.ObjectId(branchId),
      staffProfileId: new Types.ObjectId(staffProfileId),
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

    const profiles = await payrollRepository.listSalaryProfiles(restaurantId, branchId);

    const results: ISalaryPayment[] = [];

    for (const profile of profiles.data) {
      if (specificStaffId && profile.staffProfileId.toString() !== specificStaffId.toString()) {
        continue;
      }

      const existing = await payrollRepository.findByStaffAndPeriod(
        profile.staffProfileId,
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
        profile.staffProfileId,
        start,
        end,
      );

      const advances = await AdvancePaymentModel.find({
        restaurantId: new Types.ObjectId(restaurantId),
        branchId: new Types.ObjectId(branchId),
        staffProfileId: new Types.ObjectId(profile.staffProfileId),
        status: { $in: ['approved', 'paid_out'] },
      }).lean();

      const dues = await StaffDueModel.find({
        restaurantId: new Types.ObjectId(restaurantId),
        branchId: new Types.ObjectId(branchId),
        staffProfileId: new Types.ObjectId(profile.staffProfileId),
        status: { $in: ['unpaid', 'partial'] },
      }).lean();

      const advanceDeduction = advances.reduce((sum, item) => {
        const approved = Number(item.amountApproved || item.amountRequested || 0);
        const settled = Number(item.amountSettled || 0);
        const remaining = Math.max(0, approved - settled);
        const installment = Number(item.monthlyDeductionInstallment || remaining || 0);
        return sum + Math.min(remaining, installment || remaining);
      }, 0);

      const otherDuesDeduction = dues.reduce(
        (sum, item) => sum + Math.max(0, Number(item.totalAmount || 0) - Number(item.amountPaid || 0)),
        0,
      );

      const calc = calculatePayroll({
        baseAmount: profile.baseAmount,
        bonus: 0,
        standardHoursPerDay: profile.standardHoursPerDay,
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

      const payload = {
        staffProfileId: profile.staffProfileId,
        userId: profile.userId,
        restaurantId: new Types.ObjectId(restaurantId),
        branchId: new Types.ObjectId(branchId),
        period,
        periodStart: start,
        periodEnd: end,
        salaryType: profile.salaryType,

        baseAmount: profile.baseAmount,
        calculatedBase: calc.calculatedBase,
        bonus: 0,
        dailyRate: calc.dailyRate,
        hourlyRate: calc.hourlyRate,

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

        absentDeduction: calc.absentDeduction,
        halfDayDeduction: calc.halfDayDeduction,
        unpaidLeaveDeduction: calc.unpaidLeaveDeduction,
        sickLeaveDeduction: calc.sickLeaveDeduction,
        latePenalty: calc.latePenalty,
        overtimeBonus: calc.overtimeBonus,

        advanceDeduction,
        otherDuesDeduction,

        grossPay: calc.grossPay,
        totalDeductions: calc.totalDeductions,
        netPayable: calc.netPayable,

        calculationSnapshot: {
          summary,
          calc,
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

      if (!paymentRecord) {
        throw new AppError('Failed to create payroll record', 500);
      }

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
    if (!payment) {
      throw new AppError('Payment not found', 404);
    }
    return payment;
  }

  async markPaymentAsPaid(
    paymentId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    referenceNumber?: string,
  ): Promise<ISalaryPayment> {
    const payment = await this.getPaymentById(paymentId, restaurantId, branchId);

    if (payment.status === 'paid') {
      throw new AppError('Payment is already marked as paid', 400);
    }

    const updated = await payrollRepository.updatePayment(paymentId, restaurantId, branchId, {
      status: 'paid',
      paymentDate: new Date(),
      referenceNumber,
    });

    if (!updated) {
      throw new AppError('Failed to mark payment as paid', 500);
    }

    return updated;
  }
}

export const payrollService = new PayrollService();