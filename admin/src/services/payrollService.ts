// import api from '../config/api';

// const PAYROLL_API = '/payroll';

// // ── Types ────────────────────────────────────────────────────────────────────

// export interface SalaryProfile {
//   _id: string;
//   staffId: string;
//   staffName?: string;
//   baseSalary: number;
//   allowances: number;
//   deductions: number;
//   netSalary: number;
//   bankName?: string;
//   bankAccount?: string;
//   createdAt: string;
//   updatedAt: string;
// }

// export interface AdvanceRequest {
//   _id: string;
//   staffId: string;
//   staffName?: string;
//   amount: number;
//   reason: string;
//   status: 'pending' | 'approved' | 'rejected';
//   reviewedBy?: string;
//   reviewedAt?: string;
//   reviewNote?: string;
//   createdAt: string;
//   updatedAt: string;
// }

// export interface StaffDue {
//   _id: string;
//   staffId: string;
//   staffName?: string;
//   amount: number;
//   description: string;
//   type: 'deduction' | 'bonus' | 'penalty' | 'other';
//   date: string;
//   createdAt: string;
// }

// export interface PayrollRecord {
//   _id: string;
//   staffId: string;
//   staffName?: string;
//   month: number;
//   year: number;
//   baseSalary: number;
//   allowances: number;
//   deductions: number;
//   advances: number;
//   dues: number;
//   netPay: number;
//   status: 'generated' | 'paid' | 'cancelled';
//   generatedAt: string;
// }

// export interface CreateSalaryProfileInput {
//   staffId: string;
//   baseSalary: number;
//   allowances?: number;
//   deductions?: number;
//   bankName?: string;
//   bankAccount?: string;
// }

// export interface RequestAdvanceInput {
//   staffId: string;
//   amount: number;
//   reason: string;
// }

// export interface ReviewAdvanceInput {
//   status: 'approved' | 'rejected';
//   reviewNote?: string;
// }

// export interface AddDueInput {
//   staffId: string;
//   amount: number;
//   description: string;
//   type: StaffDue['type'];
//   date?: string;
// }

// export interface GeneratePayrollInput {
//   month: number;
//   year: number;
//   branchId?: string;
// }

// // ── Service ──────────────────────────────────────────────────────────────────

// export const payrollService = {
//   /** Create / update a salary profile for a staff member */
//   createSalaryProfile: async (input: CreateSalaryProfileInput): Promise<SalaryProfile> => {
//     const { data } = await api.post(`${PAYROLL_API}/profile`, input);
//     return data.data;
//   },

//   /** Request a salary advance */
//   requestAdvance: async (input: RequestAdvanceInput): Promise<AdvanceRequest> => {
//     const { data } = await api.post(`${PAYROLL_API}/advance`, input);
//     return data.data;
//   },

//   /** Review (approve / reject) an advance request */
//   reviewAdvance: async (id: string, input: ReviewAdvanceInput): Promise<AdvanceRequest> => {
//     const { data } = await api.patch(`${PAYROLL_API}/advance/${id}/review`, input);
//     return data.data;
//   },

//   /** Add a due (deduction, bonus, penalty, etc.) against a staff member */
//   addDue: async (input: AddDueInput): Promise<StaffDue> => {
//     const { data } = await api.post(`${PAYROLL_API}/due`, input);
//     return data.data;
//   },

//   /** Generate monthly payroll for a branch */
//   generatePayroll: async (input: GeneratePayrollInput): Promise<PayrollRecord[]> => {
//     const { data } = await api.post(`${PAYROLL_API}/generate`, input);
//     return data.data;
//   },
// };



import api from '../config/api';

const PAYROLL_API = '/payroll';

export type SalaryType = 'monthly' | 'daily' | 'hourly';
export type PaymentMethod = 'bank_transfer' | 'cash' | 'cheque';
export type PaymentStatus = 'pending' | 'processing' | 'paid' | 'failed' | 'cancelled';
export type AdjustmentType = 'bonus' | 'deduction' | 'penalty' | 'other';

export interface SalaryProfile {
  _id: string;
  staffProfileId: string | { _id: string; name?: string; employeeCode?: string };
  userId: string | { _id: string; name?: string; email?: string };
  salaryType: SalaryType;
  baseAmount: number;
  standardHoursPerDay: number;
  paymentMethod: PaymentMethod;
  bankName?: string;
  accountTitle?: string;
  accountNumber?: string;
  iban?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdvanceRequest {
  _id: string;
  staffProfileId: string | { _id: string; name?: string; employeeCode?: string };
  userId: string | { _id: string; name?: string; email?: string };
  amountRequested: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'paid_out' | 'settled';
  amountApproved?: number;
  monthlyDeductionInstallment?: number;
  amountSettled?: number;
  reviewedBy?: string | { _id: string; name?: string; email?: string };
  reviewedAt?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StaffDue {
  _id: string;
  staffProfileId: string | { _id: string; name?: string; employeeCode?: string };
  userId: string | { _id: string; name?: string; email?: string };
  dueType: 'uniform' | 'food' | 'damage' | 'loan' | 'other';
  description: string;
  totalAmount: number;
  amountPaid: number;
  status: 'unpaid' | 'partial' | 'paid' | 'cancelled';
  incurredDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface PayrollRecord {
  _id: string;
  staffProfileId: string | { _id: string; name?: string; employeeCode?: string };
  userId: string | { _id: string; name?: string; email?: string };
  period: string;
  salaryType: SalaryType;

  baseAmount: number;
  calculatedBase: number;
  bonus: number;
  dailyRate: number;
  hourlyRate: number;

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

  absentDeduction: number;
  halfDayDeduction: number;
  unpaidLeaveDeduction: number;
  sickLeaveDeduction: number;
  latePenalty: number;
  overtimeBonus: number;

  advanceDeduction: number;
  otherDuesDeduction: number;

  grossPay: number;
  totalDeductions: number;
  netPayable: number;

  status: PaymentStatus;
  paymentMethod: PaymentMethod;
  paymentDate?: string;
  referenceNumber?: string;
  notes?: string;
  calculationSnapshot?: {
    summary?: Record<string, number>;
    calc?: Record<string, any>;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CreateSalaryProfileInput {
  staffProfileId: string;
  salaryType: SalaryType;
  baseAmount: number;
  standardHoursPerDay?: number;
  paymentMethod?: PaymentMethod;
  bankName?: string;
  accountTitle?: string;
  accountNumber?: string;
  iban?: string;
}

export interface RequestAdvanceInput {
  staffProfileId: string;
  amount: number;
  reason: string;
}

export interface ReviewAdvanceInput {
  status: 'approved' | 'rejected';
  amountApproved?: number;
  monthlyDeduction?: number;
  rejectionReason?: string;
}

export interface AddDueInput {
  staffProfileId: string;
  dueType: 'uniform' | 'food' | 'damage' | 'loan' | 'other';
  description: string;
  totalAmount: number;
}

export interface GeneratePayrollInput {
  period: string;
  staffProfileId?: string;
}

export interface PayrollSummaryResponse {
  totalPayable: number;
  paidCount: number;
  pendingCount: number;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

function unwrapApiData<T>(response: any): T {
  return response?.data?.data ?? response?.data ?? response;
}

function cleanObject<T extends Record<string, any>>(obj: T): Partial<T> {
  const cleaned: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== '' && value !== null && value !== undefined) {
      cleaned[key] = value;
    }
  }
  return cleaned as Partial<T>;
}

export const payrollService = {
  createSalaryProfile: async (input: CreateSalaryProfileInput): Promise<SalaryProfile> => {
    const { data } = await api.post(`${PAYROLL_API}/salary-profile`, cleanObject(input));
    const payload = unwrapApiData<any>(data);
    return payload?.data ?? payload;
  },

  requestAdvance: async (input: RequestAdvanceInput): Promise<AdvanceRequest> => {
    const { data } = await api.post(`${PAYROLL_API}/advance/request`, cleanObject(input));
    const payload = unwrapApiData<any>(data);
    return payload?.data ?? payload;
  },

  reviewAdvance: async (id: string, input: ReviewAdvanceInput): Promise<AdvanceRequest> => {
    const { data } = await api.patch(`${PAYROLL_API}/advance/${id}/review`, cleanObject(input));
    const payload = unwrapApiData<any>(data);
    return payload?.data ?? payload;
  },

  addDue: async (input: AddDueInput): Promise<StaffDue> => {
    const { data } = await api.post(`${PAYROLL_API}/due`, cleanObject(input));
    const payload = unwrapApiData<any>(data);
    return payload?.data ?? payload;
  },

  generatePayroll: async (input: GeneratePayrollInput): Promise<PayrollRecord[]> => {
    const { data } = await api.post(`${PAYROLL_API}/generate`, cleanObject(input));
    const payload = unwrapApiData<any>(data);
    return payload?.payments ?? payload?.data?.payments ?? payload?.data ?? payload ?? [];
  },

  getPayrollSummary: async (period: string): Promise<PayrollSummaryResponse> => {
    const { data } = await api.get(`${PAYROLL_API}/summary`, { params: { period } });
    const payload = unwrapApiData<any>(data);
    return payload?.summary ?? payload?.data?.summary ?? payload ?? {
      totalPayable: 0,
      paidCount: 0,
      pendingCount: 0,
    };
  },

  listPayments: async (params?: {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }): Promise<{ data: PayrollRecord[]; pagination: Pagination }> => {
    const { data } = await api.get(`${PAYROLL_API}/payments`, { params: cleanObject(params || {}) });
    const payload = unwrapApiData<any>(data);

    return {
      data: payload?.data ?? payload?.payments ?? [],
      pagination: payload?.pagination ?? { total: 0, page: 1, limit: 20, pages: 0 },
    };
  },

  markPaid: async (id: string, referenceNumber?: string): Promise<PayrollRecord> => {
    const { data } = await api.patch(`${PAYROLL_API}/payments/${id}/mark-paid`, {
      referenceNumber,
    });
    const payload = unwrapApiData<any>(data);
    return payload?.data ?? payload;
  },
};