import api from '../config/api';

const PAYROLL_API = '/payroll';

export type SalaryType = 'monthly' | 'daily' | 'hourly';
export type PaymentMethod = 'bank_transfer' | 'cash' | 'cheque';
export type PaymentStatus = 'pending' | 'processing' | 'paid' | 'failed' | 'cancelled';
export type AdvanceStatus = 'pending' | 'approved' | 'rejected' | 'paid_out' | 'settled';
export type DueStatus = 'unpaid' | 'partial' | 'paid' | 'cancelled';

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
  status: AdvanceStatus;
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
  status: DueStatus;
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

// export interface UpdateSalaryProfileInput extends CreateSalaryProfileInput {
//   isActive?: boolean;
// }

export interface  UpdateSalaryProfileInput  {
  salaryType?: SalaryType;
  baseAmount?: number;
  standardHoursPerDay?: number;
  paymentMethod?: PaymentMethod;
  bankName?: string;
  accountTitle?: string;
  accountNumber?: string;
  iban?: string;
  isActive?: boolean;
};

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
  canManage?: boolean;
  totalPayable: number;
  paidCount: number;
  pendingCount: number;
  totalGross?: number;
  totalDeductions?: number;
  totalAdvanceDeduction?: number;
  totalOtherDuesDeduction?: number;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface PayrollListParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  period?: string;
  branchId?: string;
  staffProfileId?: string;
  status?: string;
  search?: string;
  isActive?: boolean;
}

type ListPayload<T> = {
  data: T[];
  pagination: Pagination;
};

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

function extractListPayload<T>(response: any, keys: string[]): ListPayload<T> {
  const payload = unwrapApiData<any>(response);

  for (const key of keys) {
    if (Array.isArray(payload?.[key])) {
      return {
        data: payload[key],
        pagination: payload?.pagination ?? { total: 0, page: 1, limit: 20, pages: 0 },
      };
    }

    if (Array.isArray(payload?.data?.[key])) {
      return {
        data: payload.data[key],
        pagination: payload?.data?.pagination ?? payload?.pagination ?? { total: 0, page: 1, limit: 20, pages: 0 },
      };
    }
  }

  if (Array.isArray(payload?.data)) {
    return {
      data: payload.data,
      pagination: payload?.pagination ?? { total: 0, page: 1, limit: 20, pages: 0 },
    };
  }

  return {
    data: [],
    pagination: payload?.pagination ?? payload?.data?.pagination ?? { total: 0, page: 1, limit: 20, pages: 0 },
  };
}

export const payrollService = {
  createSalaryProfile: async (input: CreateSalaryProfileInput): Promise<SalaryProfile> => {
    const { data } = await api.post(`${PAYROLL_API}/salary-profile`, cleanObject(input));
    const payload = unwrapApiData<any>(data);
    return payload?.profile ?? payload?.data?.profile ?? payload?.data ?? payload;
  },

  updateSalaryProfile: async (
    id: string,
    input: UpdateSalaryProfileInput,
  ): Promise<SalaryProfile> => {
    const { data } = await api.patch(`${PAYROLL_API}/salary-profiles/${id}`, cleanObject(input));
    const payload = unwrapApiData<any>(data);
    return payload?.profile ?? payload?.data?.profile ?? payload?.data ?? payload;
  },

  listSalaryProfiles: async (params?: PayrollListParams): Promise<ListPayload<SalaryProfile>> => {
    const { data } = await api.get(`${PAYROLL_API}/salary-profiles`, {
      params: cleanObject(params || {}),
    });
    return extractListPayload<SalaryProfile>(data, ['profiles', 'salaryProfiles']);
  },

  getSalaryProfile: async (id: string): Promise<SalaryProfile> => {
    const { data } = await api.get(`${PAYROLL_API}/salary-profiles/${id}`);
    const payload = unwrapApiData<any>(data);
    return payload?.profile ?? payload?.data?.profile ?? payload?.data ?? payload;
  },

  getSalaryProfileByStaff: async (
    staffProfileId: string,
    branchId?: string,
  ): Promise<SalaryProfile | null> => {
    const { data } = await api.get(`${PAYROLL_API}/salary-profiles`, {
      params: cleanObject({
        staffProfileId,
        branchId,
        page: 1,
        limit: 1,
        isActive: true,
        sortBy: 'createdAt',
        sortOrder: 'desc',
      }),
    });

    const payload = unwrapApiData<any>(data);
    return payload?.profiles?.[0] ?? payload?.data?.profiles?.[0] ?? payload?.data?.[0] ?? null;
  },

  requestAdvance: async (input: RequestAdvanceInput): Promise<AdvanceRequest> => {
    const { data } = await api.post(`${PAYROLL_API}/advance/request`, cleanObject(input));
    const payload = unwrapApiData<any>(data);
    return payload?.advance ?? payload?.data?.advance ?? payload?.data ?? payload;
  },

  listAdvances: async (params?: PayrollListParams): Promise<ListPayload<AdvanceRequest>> => {
    const { data } = await api.get(`${PAYROLL_API}/advances`, {
      params: cleanObject(params || {}),
    });
    return extractListPayload<AdvanceRequest>(data, ['advances', 'advanceRequests']);
  },

  getAdvance: async (id: string): Promise<AdvanceRequest> => {
    const { data } = await api.get(`${PAYROLL_API}/advances/${id}`);
    const payload = unwrapApiData<any>(data);
    return payload?.advance ?? payload?.data?.advance ?? payload?.data ?? payload;
  },

  reviewAdvance: async (id: string, input: ReviewAdvanceInput): Promise<AdvanceRequest> => {
    const { data } = await api.patch(`${PAYROLL_API}/advance/${id}/review`, cleanObject(input));
    const payload = unwrapApiData<any>(data);
    return payload?.advance ?? payload?.data?.advance ?? payload?.data ?? payload;
  },

  addDue: async (input: AddDueInput): Promise<StaffDue> => {
    const { data } = await api.post(`${PAYROLL_API}/due`, cleanObject(input));
    const payload = unwrapApiData<any>(data);
    return payload?.due ?? payload?.data?.due ?? payload?.data ?? payload;
  },

  listDues: async (params?: PayrollListParams): Promise<ListPayload<StaffDue>> => {
    const { data } = await api.get(`${PAYROLL_API}/dues`, {
      params: cleanObject(params || {}),
    });
    return extractListPayload<StaffDue>(data, ['dues', 'staffDues']);
  },

  getDue: async (id: string): Promise<StaffDue> => {
    const { data } = await api.get(`${PAYROLL_API}/dues/${id}`);
    const payload = unwrapApiData<any>(data);
    return payload?.due ?? payload?.data?.due ?? payload?.data ?? payload;
  },

  generatePayroll: async (input: GeneratePayrollInput): Promise<PayrollRecord[]> => {
    const { data } = await api.post(`${PAYROLL_API}/generate`, cleanObject(input));
    const payload = unwrapApiData<any>(data);
    return payload?.payments ?? payload?.data?.payments ?? payload?.data ?? payload ?? [];
  },

  getPayrollSummary: async (
    period: string,
    branchId?: string,
  ): Promise<PayrollSummaryResponse> => {
    const { data } = await api.get(`${PAYROLL_API}/summary`, {
      params: cleanObject({ period, branchId }),
    });
    const payload = unwrapApiData<any>(data);
    return payload?.summary ?? payload?.data?.summary ?? payload ?? {
      totalPayable: 0,
      paidCount: 0,
      pendingCount: 0,
      totalGross: 0,
      totalDeductions: 0,
      totalAdvanceDeduction: 0,
      totalOtherDuesDeduction: 0,
    };
  },

  listPayments: async (params?: PayrollListParams): Promise<ListPayload<PayrollRecord>> => {
    const { data } = await api.get(`${PAYROLL_API}/payments`, {
      params: cleanObject(params || {}),
    });
    return extractListPayload<PayrollRecord>(data, ['payments', 'records', 'salaryPayments']);
  },

  getPayment: async (id: string): Promise<PayrollRecord> => {
    const { data } = await api.get(`${PAYROLL_API}/payments/${id}`);
    const payload = unwrapApiData<any>(data);
    return payload?.payment ?? payload?.data?.payment ?? payload?.data ?? payload;
  },

  markPaid: async (id: string, referenceNumber?: string): Promise<PayrollRecord> => {
    const { data } = await api.patch(`${PAYROLL_API}/payments/${id}/mark-paid`, {
      referenceNumber,
    });
    const payload = unwrapApiData<any>(data);
    return payload?.data ?? payload?.payment ?? payload;
  },
};