import api from '../config/api';

const SHIFT_API = '/shifts';

export interface Shift {
  _id: string;
  name: string;
  shiftType: 'morning' | 'evening' | 'night' | 'custom';
  startTime: string;
  endTime: string;
  branchId: string;
  workingDays: number[];
  maxStaff?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ShiftFilters {
  branchId?: string;
  search?: string;
}

export interface CreateShiftInput {
  name: string;
  shiftType: 'morning' | 'evening' | 'night' | 'custom';
  startTime: string;
  endTime: string;
  breakMinutes?: number;
  workingDays: number[];
  maxStaff?: number;
  isActive?: boolean;
}

export interface AssignShiftInput {
  shiftId: string;
  staffProfileId: string;
  effectiveFrom: string;
  effectiveTo?: string;
}

function unwrap<T>(response: any): T {
  return response?.data?.data ?? response?.data ?? response;
}

export const shiftService = {
  getAll: async (params?: ShiftFilters): Promise<{ data: Shift[]; pagination?: any }> => {
    const response = await api.get(SHIFT_API, { params });
    const payload = unwrap<any>(response);
    return {
      data: Array.isArray(payload?.data) ? payload.data : payload?.data || payload?.shifts || [],
      pagination: payload?.pagination,
    };
  },

  create: async (input: CreateShiftInput, branchId?: string): Promise<Shift> => {
    const response = await api.post(SHIFT_API, input, {
      params: branchId ? { branchId } : undefined,
    });
    const payload = unwrap<any>(response);
    return payload?.data ?? payload;
  },

  assignStaff: async (input: AssignShiftInput, branchId?: string): Promise<any> => {
    const response = await api.post(`${SHIFT_API}/assign`, input, {
      params: branchId ? { branchId } : undefined,
    });
    const payload = unwrap<any>(response);
    return payload?.data ?? payload;
  },
};