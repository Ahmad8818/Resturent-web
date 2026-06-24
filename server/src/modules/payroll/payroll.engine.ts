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

  halfDayDeductionFactor?: number;
  overtimeMultiplier?: number;
  latePenaltyMultiplier?: number;
  sickLeavePaid?: boolean;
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

  earnings: {
    basePay: number;
    bonus: number;
    overtimeBonus: number;
    grossPay: number;
  };

  deductions: {
    absentDeduction: number;
    halfDayDeduction: number;
    unpaidLeaveDeduction: number;
    sickLeaveDeduction: number;
    latePenalty: number;
    advanceDeduction: number;
    otherDuesDeduction: number;
    totalDeductions: number;
  };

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

function money(value: number) {
  return Number(Math.max(0, value).toFixed(2));
}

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

  const absentDeduction = input.salaryType === 'monthly' ? absentDays * dailyRate : 0;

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

  const overtimeBonus = (totalOvertimeMinutes / 60) * hourlyRate * overtimeMultiplier;

  const grossPay = calculatedBase + bonus + overtimeBonus;

  const totalDeductions =
    absentDeduction +
    halfDayDeduction +
    unpaidLeaveDeduction +
    sickLeaveDeduction +
    latePenalty +
    advanceDeduction +
    otherDuesDeduction;

  const netPayable = Math.max(0, grossPay - totalDeductions);

  return {
    calculatedBase: money(calculatedBase),
    dailyRate: money(dailyRate),
    hourlyRate: money(hourlyRate),

    absentDeduction: money(absentDeduction),
    halfDayDeduction: money(halfDayDeduction),
    unpaidLeaveDeduction: money(unpaidLeaveDeduction),
    sickLeaveDeduction: money(sickLeaveDeduction),
    latePenalty: money(latePenalty),
    overtimeBonus: money(overtimeBonus),

    grossPay: money(grossPay),
    totalDeductions: money(totalDeductions),
    netPayable: money(netPayable),

    earnings: {
      basePay: money(calculatedBase),
      bonus: money(bonus),
      overtimeBonus: money(overtimeBonus),
      grossPay: money(grossPay),
    },

    deductions: {
      absentDeduction: money(absentDeduction),
      halfDayDeduction: money(halfDayDeduction),
      unpaidLeaveDeduction: money(unpaidLeaveDeduction),
      sickLeaveDeduction: money(sickLeaveDeduction),
      latePenalty: money(latePenalty),
      advanceDeduction: money(advanceDeduction),
      otherDuesDeduction: money(otherDuesDeduction),
      totalDeductions: money(totalDeductions),
    },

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