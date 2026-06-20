// /**
//  * Pure function payroll calculation engine.
//  * No database logic here. Easily unit testable.
//  */

// export interface PayrollInput {
//     baseAmount: number;
//     bonus: number;
//     standardHoursPerDay: number;
//     salaryType: 'monthly' | 'daily' | 'hourly';
    
//     // Attendance records for the period
//     workingDaysInPeriod: number; // e.g. 26 or 30
//     daysPresent: number;
//     daysAbsent: number;
//     daysLate: number;
//     totalLateMinutes: number;
//     totalOvertimeMinutes: number;
    
//     // Pre-calculated deductions
//     advanceDeduction: number;
//     otherDuesDeduction: number;
// }

// export interface PayrollOutput {
//     calculatedBase: number;
//     absentDeduction: number;
//     latePenalty: number;
//     overtimeBonus: number;
//     netPayable: number;
// }

// /**
//  * Advanced payroll calculation based on Saudi/Gulf standard practices
//  */
// export const calculatePayroll = (input: PayrollInput): PayrollOutput => {
//     let calculatedBase = input.baseAmount;
//     let absentDeduction = 0;
//     let latePenalty = 0;
//     let overtimeBonus = 0;
    
//     const { salaryType, baseAmount, standardHoursPerDay } = input;
    
//     // 1. Calculate per-day and per-hour rates based on salary type
//     let dailyRate = 0;
//     let hourlyRate = 0;
    
//     if (salaryType === 'monthly') {
//         // Standard assumption: monthly salary divided by standard working days (typically 30)
//         dailyRate = baseAmount / 30; 
//         hourlyRate = dailyRate / standardHoursPerDay;
        
//         // Absent deduction: days absent * daily rate
//         absentDeduction = input.daysAbsent * dailyRate;
        
//     } else if (salaryType === 'daily') {
//         dailyRate = baseAmount;
//         hourlyRate = dailyRate / standardHoursPerDay;
        
//         // Base is only what they actually worked
//         calculatedBase = input.daysPresent * dailyRate;
        
//     } else if (salaryType === 'hourly') {
//         hourlyRate = baseAmount;
//         dailyRate = hourlyRate * standardHoursPerDay;
        
//         // Base is calculated externally if hourly, but we assume baseAmount here is total hours * hourly rate
//         // If not, caller must pre-calculate baseAmount for hourly.
//         // Assuming caller passes: baseAmount = total hours worked * hourly rate
//     }

//     // 2. Late Penalty Calculation
//     // Policy: After grace period, deduct exact minutes based on hourly rate
//     if (input.totalLateMinutes > 0) {
//         // Convert minutes to hours
//         const lateHours = input.totalLateMinutes / 60;
//         latePenalty = lateHours * hourlyRate;
//     }
    
//     // 3. Overtime Calculation
//     // Policy: Overtime is typically 1.5x regular hourly rate
//     if (input.totalOvertimeMinutes > 0) {
//         const overtimeHours = input.totalOvertimeMinutes / 60;
//         const overtimeRate = hourlyRate * 1.5;
//         overtimeBonus = overtimeHours * overtimeRate;
//     }

//     // 4. Final Net Payable
//     const netPayable = 
//         calculatedBase + 
//         input.bonus + 
//         overtimeBonus - 
//         absentDeduction - 
//         latePenalty - 
//         input.advanceDeduction - 
//         input.otherDuesDeduction;

//     return {
//         calculatedBase: parseFloat(calculatedBase.toFixed(2)),
//         absentDeduction: parseFloat(absentDeduction.toFixed(2)),
//         latePenalty: parseFloat(latePenalty.toFixed(2)),
//         overtimeBonus: parseFloat(overtimeBonus.toFixed(2)),
//         netPayable: parseFloat(Math.max(0, netPayable).toFixed(2)) // Cannot be negative
//     };
// };



/**
 * Pure payroll calculation engine.
 * No database logic here.
 * Safe for unit tests.
 */

export type SalaryType = 'monthly' | 'daily' | 'hourly';

export interface PayrollInput {
  baseAmount: number;
  bonus: number;
  standardHoursPerDay: number;
  salaryType: SalaryType;

  workingDaysInPeriod: number;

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

  advanceDeduction: number;
  otherDuesDeduction: number;

  halfDayDeductionFactor?: number; // default 0.5
  overtimeMultiplier?: number; // default 1.5
  latePenaltyMultiplier?: number; // default 1
  sickLeavePaid?: boolean; // default false
}

export interface PayrollOutput {
  calculatedBase: number;
  dailyRate: number;
  hourlyRate: number;

  absentDeduction: number;
  halfDayDeduction: number;
  unpaidLeaveDeduction: number;
  sickLeaveDeduction: number;
  latePenalty: number;
  overtimeBonus: number;

  grossPay: number;
  totalDeductions: number;
  netPayable: number;

  breakdown: {
    presentDays: number;
    absentDays: number;
    lateDays: number;
    halfDayDays: number;
    paidLeaveDays: number;
    unpaidLeaveDays: number;
    holidayDays: number;
    sickDays: number;
    totalLateMinutes: number;
    totalOvertimeMinutes: number;
    totalNetWorkingMinutes: number;
  };
}

function n(value: unknown, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function clamp2(value: number) {
  return Number(value.toFixed(2));
}

// export const calculatePayroll = (input: PayrollInput): PayrollOutput => {

//   const baseAmount = Math.max(0, n(input.baseAmount));
//   const bonus = Math.max(0, n(input.bonus));
//   const standardHoursPerDay = Math.max(1, n(input.standardHoursPerDay, 8));
//   const workingDaysInPeriod = Math.max(1, n(input.workingDaysInPeriod, 30));

//   const daysPresent = Math.max(0, n(input.daysPresent));
//   const daysAbsent = Math.max(0, n(input.daysAbsent));
//   const daysLate = Math.max(0, n(input.daysLate));
//   const daysHalfDay = Math.max(0, n(input.daysHalfDay));

//   const paidLeaveDays = Math.max(0, n(input.paidLeaveDays));
//   const unpaidLeaveDays = Math.max(0, n(input.unpaidLeaveDays));
//   const holidayDays = Math.max(0, n(input.holidayDays));
//   const sickDays = Math.max(0, n(input.sickDays));

//   const totalLateMinutes = Math.max(0, n(input.totalLateMinutes));
//   const totalOvertimeMinutes = Math.max(0, n(input.totalOvertimeMinutes));
//   const totalNetWorkingMinutes = Math.max(0, n(input.totalNetWorkingMinutes));

//   const advanceDeduction = Math.max(0, n(input.advanceDeduction));
//   const otherDuesDeduction = Math.max(0, n(input.otherDuesDeduction));

//   const halfDayDeductionFactor = Math.min(
//     1,
//     Math.max(0, n(input.halfDayDeductionFactor, 0.5)),
//   );
//   const overtimeMultiplier = Math.max(0, n(input.overtimeMultiplier, 1.5));
//   const latePenaltyMultiplier = Math.max(0, n(input.latePenaltyMultiplier, 1));
//   const sickLeavePaid = input.sickLeavePaid ?? false;

//   let dailyRate = 0;
//   let hourlyRate = 0;
//   let calculatedBase = 0;

//   const unpaidSickDays = sickLeavePaid ? 0 : sickDays;
//   const paidSickDays = sickLeavePaid ? sickDays : 0;

//   if (input.salaryType === 'monthly') {
//     dailyRate = baseAmount / workingDaysInPeriod;
//     hourlyRate = dailyRate / standardHoursPerDay;
//     calculatedBase = baseAmount;
//   }

//   if (input.salaryType === 'daily') {
//     dailyRate = baseAmount;
//     hourlyRate = dailyRate / standardHoursPerDay;

//     const payableDays =
//       daysPresent +
//       paidLeaveDays +
//       holidayDays +
//       paidSickDays +
//       daysHalfDay * halfDayDeductionFactor;

//     calculatedBase = payableDays * dailyRate;
//   }

//   if (input.salaryType === 'hourly') {
//     hourlyRate = baseAmount;
//     dailyRate = hourlyRate * standardHoursPerDay;

//     const payableHours =
//       totalNetWorkingMinutes / 60 +
//       (paidLeaveDays + holidayDays + paidSickDays) * standardHoursPerDay +
//       daysHalfDay * standardHoursPerDay * halfDayDeductionFactor;

//     calculatedBase = payableHours * hourlyRate;
//   }

//   const absentDeduction =
//     input.salaryType === 'monthly' ? daysAbsent * dailyRate : 0;

//   const halfDayDeduction =
//     input.salaryType === 'monthly' ? daysHalfDay * dailyRate * halfDayDeductionFactor : 0;

//   const unpaidLeaveDeduction =
//     input.salaryType === 'monthly' || input.salaryType === 'daily'
//       ? unpaidLeaveDays * dailyRate
//       : 0;

//   const sickLeaveDeduction =
//     input.salaryType === 'monthly' || input.salaryType === 'daily'
//       ? unpaidSickDays * dailyRate
//       : 0;

//   const latePenalty =
//     input.salaryType === 'hourly'
//       ? 0
//       : (totalLateMinutes / 60) * hourlyRate * latePenaltyMultiplier;

//   const overtimeBonus =
//     (totalOvertimeMinutes / 60) * hourlyRate * overtimeMultiplier;

//   const grossPay =
//     calculatedBase +
//     bonus +
//     overtimeBonus -
//     absentDeduction -
//     halfDayDeduction -
//     unpaidLeaveDeduction -
//     sickLeaveDeduction -
//     latePenalty;

//   const totalDeductions =
//     absentDeduction +
//     halfDayDeduction +
//     unpaidLeaveDeduction +
//     sickLeaveDeduction +
//     latePenalty +
//     advanceDeduction +
//     otherDuesDeduction;

//   const netPayable = Math.max(
//     0,
//     grossPay - advanceDeduction - otherDuesDeduction,
//   );

//   return {
//     calculatedBase: clamp2(calculatedBase),
//     dailyRate: clamp2(dailyRate),
//     hourlyRate: clamp2(hourlyRate),
//     absentDeduction: clamp2(absentDeduction),
//     halfDayDeduction: clamp2(halfDayDeduction),
//     unpaidLeaveDeduction: clamp2(unpaidLeaveDeduction),
//     sickLeaveDeduction: clamp2(sickLeaveDeduction),
//     latePenalty: clamp2(latePenalty),
//     overtimeBonus: clamp2(overtimeBonus),
//     grossPay: clamp2(grossPay),
//     totalDeductions: clamp2(totalDeductions),
//     netPayable: clamp2(netPayable),
//     breakdown: {
//       presentDays,
//       absentDays,
//       lateDays,
//       halfDayDays,
//       paidLeaveDays,
//       unpaidLeaveDays,
//       holidayDays,
//       sickDays,
//       totalLateMinutes,
//       totalOvertimeMinutes,
//       totalNetWorkingMinutes,
//     },
//   };
// };


export const calculatePayroll = (input: PayrollInput): PayrollOutput => {
  const baseAmount = Math.max(0, n(input.baseAmount));
  const bonus = Math.max(0, n(input.bonus));
  const standardHoursPerDay = Math.max(1, n(input.standardHoursPerDay, 8));
  const workingDaysInPeriod = Math.max(1, n(input.workingDaysInPeriod, 30));

  const presentDays = Math.max(0, n(input.daysPresent));
  const absentDays = Math.max(0, n(input.daysAbsent));
  const lateDays = Math.max(0, n(input.daysLate));
  const halfDayDays = Math.max(0, n(input.daysHalfDay));

  const paidLeaveDays = Math.max(0, n(input.paidLeaveDays));
  const unpaidLeaveDays = Math.max(0, n(input.unpaidLeaveDays));
  const holidayDays = Math.max(0, n(input.holidayDays));
  const sickDays = Math.max(0, n(input.sickDays));

  const totalLateMinutes = Math.max(0, n(input.totalLateMinutes));
  const totalOvertimeMinutes = Math.max(0, n(input.totalOvertimeMinutes));
  const totalNetWorkingMinutes = Math.max(0, n(input.totalNetWorkingMinutes));

  const advanceDeduction = Math.max(0, n(input.advanceDeduction));
  const otherDuesDeduction = Math.max(0, n(input.otherDuesDeduction));

  const halfDayDeductionFactor = Math.min(1, Math.max(0, n(input.halfDayDeductionFactor, 0.5)));
  const overtimeMultiplier = Math.max(0, n(input.overtimeMultiplier, 1.5));
  const latePenaltyMultiplier = Math.max(0, n(input.latePenaltyMultiplier, 1));
  const sickLeavePaid = input.sickLeavePaid ?? false;

  let dailyRate = 0;
  let hourlyRate = 0;
  let calculatedBase = 0;

  const unpaidSickDays = sickLeavePaid ? 0 : sickDays;
  const paidSickDays = sickLeavePaid ? sickDays : 0;

  if (input.salaryType === 'monthly') {
    dailyRate = baseAmount / workingDaysInPeriod;
    hourlyRate = dailyRate / standardHoursPerDay;
    calculatedBase = baseAmount;
  }

  if (input.salaryType === 'daily') {
    dailyRate = baseAmount;
    hourlyRate = dailyRate / standardHoursPerDay;

    const payableDays =
      presentDays +
      paidLeaveDays +
      holidayDays +
      paidSickDays +
      halfDayDays * halfDayDeductionFactor;

    calculatedBase = payableDays * dailyRate;
  }

  if (input.salaryType === 'hourly') {
    hourlyRate = baseAmount;
    dailyRate = hourlyRate * standardHoursPerDay;

    const payableHours =
      totalNetWorkingMinutes / 60 +
      (paidLeaveDays + holidayDays + paidSickDays) * standardHoursPerDay +
      halfDayDays * standardHoursPerDay * halfDayDeductionFactor;

    calculatedBase = payableHours * hourlyRate;
  }

  const absentDeduction =
    input.salaryType === 'monthly' ? absentDays * dailyRate : 0;

  const halfDayDeduction =
    input.salaryType === 'monthly' ? halfDayDays * dailyRate * halfDayDeductionFactor : 0;

  const unpaidLeaveDeduction =
    input.salaryType === 'monthly' || input.salaryType === 'daily'
      ? unpaidLeaveDays * dailyRate
      : 0;

  const sickLeaveDeduction =
    input.salaryType === 'monthly' || input.salaryType === 'daily'
      ? unpaidSickDays * dailyRate
      : 0;

  const latePenalty =
    input.salaryType === 'hourly'
      ? 0
      : (totalLateMinutes / 60) * hourlyRate * latePenaltyMultiplier;

  const overtimeBonus =
    (totalOvertimeMinutes / 60) * hourlyRate * overtimeMultiplier;

  const grossPay =
    calculatedBase +
    bonus +
    overtimeBonus -
    absentDeduction -
    halfDayDeduction -
    unpaidLeaveDeduction -
    sickLeaveDeduction -
    latePenalty;

  const totalDeductions =
    absentDeduction +
    halfDayDeduction +
    unpaidLeaveDeduction +
    sickLeaveDeduction +
    latePenalty +
    advanceDeduction +
    otherDuesDeduction;

  const netPayable = Math.max(0, grossPay - advanceDeduction - otherDuesDeduction);

  return {
    calculatedBase: clamp2(calculatedBase),
    dailyRate: clamp2(dailyRate),
    hourlyRate: clamp2(hourlyRate),
    absentDeduction: clamp2(absentDeduction),
    halfDayDeduction: clamp2(halfDayDeduction),
    unpaidLeaveDeduction: clamp2(unpaidLeaveDeduction),
    sickLeaveDeduction: clamp2(sickLeaveDeduction),
    latePenalty: clamp2(latePenalty),
    overtimeBonus: clamp2(overtimeBonus),
    grossPay: clamp2(grossPay),
    totalDeductions: clamp2(totalDeductions),
    netPayable: clamp2(netPayable),
    breakdown: {
      presentDays,
      absentDays,
      lateDays,
      halfDayDays,
      paidLeaveDays,
      unpaidLeaveDays,
      holidayDays,
      sickDays,
      totalLateMinutes,
      totalOvertimeMinutes,
      totalNetWorkingMinutes,
    },
  };
};