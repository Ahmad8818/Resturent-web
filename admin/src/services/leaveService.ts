// frontend/src/services/leaveService.ts
import api from '../config/api';

const LEAVE_API = '/leaves';

export type LeaveType =
  | 'annual'
  | 'sick'
  | 'casual'
  | 'unpaid'
  | 'emergency'
  | 'maternity'
  | 'paternity';

export type LeaveStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

export interface LeaveUserLite {
  _id: string;
  name?: string;
  email?: string;
  role?: string;
  phone?: string;
}

export interface LeaveStaffLite {
  _id: string;
  name?: string;
  employeeCode?: string;
  userId?: string | LeaveUserLite;
  branchId?: string;
}

export interface LeaveRequest {
  _id: string;
  staffProfileId: string | LeaveStaffLite;
  userId?: string | LeaveUserLite;
  restaurantId?: string;
  branchId?: string;
  leaveType: LeaveType;
  dateFrom: string;
  dateTo: string;
  totalDays: number;
  reason: string;
  status: LeaveStatus;
  reviewedBy?: string | LeaveUserLite;
  reviewedAt?: string;
  rejectionReason?: string;
  isPaid: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LeavePagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface LeaveListResponse {
  leaves: LeaveRequest[];
  pagination: LeavePagination;
}

export interface LeaveFilters {
  staffProfileId?: string;
  status?: LeaveStatus;
  search?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CreateLeaveInput {
  staffProfileId?: string;
  leaveType: LeaveType;
  dateFrom: string;
  dateTo: string;
  reason: string;
  isPaid?: boolean;
}

export interface ReviewLeaveInput {
  isPaid?: boolean;
  rejectionReason?: string;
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

function normalizeLeave(leave: any): LeaveRequest {
  return {
    ...leave,
    isPaid: leave?.isPaid ?? false,
  };
}

function normalizeLeaveList(payload: any): LeaveListResponse {
  const list = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload?.leaves)
      ? payload.leaves
      : [];

  return {
    leaves: list.map(normalizeLeave),
    pagination: payload?.pagination || {
      total: 0,
      page: 1,
      limit: 30,
      pages: 0,
    },
  };
}

export const leaveService = {
  getAll: async (params?: LeaveFilters): Promise<LeaveListResponse> => {
    const res = await api.get(LEAVE_API, { params: cleanObject(params || {}) });
    const payload = unwrapApiData<any>(res);
    return normalizeLeaveList(payload);
  },

  create: async (input: CreateLeaveInput): Promise<LeaveRequest> => {
    const res = await api.post(LEAVE_API, cleanObject(input));
    const payload = unwrapApiData<any>(res);
    return normalizeLeave(payload?.data ?? payload);
  },

  approve: async (id: string, input?: ReviewLeaveInput): Promise<LeaveRequest> => {
    const res = await api.post(`${LEAVE_API}/${id}/approve`, cleanObject(input || {}));
    const payload = unwrapApiData<any>(res);
    return normalizeLeave(payload?.data ?? payload);
  },

  reject: async (id: string, input: ReviewLeaveInput): Promise<LeaveRequest> => {
    const res = await api.post(`${LEAVE_API}/${id}/reject`, cleanObject(input));
    const payload = unwrapApiData<any>(res);
    return normalizeLeave(payload?.data ?? payload);
  },

  cancel: async (id: string): Promise<LeaveRequest> => {
    const res = await api.post(`${LEAVE_API}/${id}/cancel`);
    const payload = unwrapApiData<any>(res);
    return normalizeLeave(payload?.data ?? payload);
  },

  update: async (id: string, input: Partial<CreateLeaveInput>): Promise<LeaveRequest> => {
    const res = await api.patch(`${LEAVE_API}/${id}`, cleanObject(input));
    const payload = unwrapApiData<any>(res);
    return normalizeLeave(payload?.data ?? payload);
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`${LEAVE_API}/${id}`);
  },

  getStats: async (): Promise<any> => {
    const res = await api.get(`${LEAVE_API}/stats/by-type`);
    const payload = unwrapApiData<any>(res);
    return payload?.data ?? payload;
  },

  getUsedDays: async (params: {
    staffProfileId: string;
    year: number;
    month: number;
    leaveType?: string;
  }): Promise<any> => {
    const res = await api.get(`${LEAVE_API}/balance/used`, { params });
    const payload = unwrapApiData<any>(res);
    return payload?.data ?? payload;
  },
};