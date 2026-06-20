// import api from '../config/api';

// const LEAVE_API = '/leaves';

// // ── Types ────────────────────────────────────────────────────────────────────

// export interface LeaveRequest {
//   _id: string;
//   staffId: string;
//   staffName?: string;
//   branchId: string;
//   type: 'sick' | 'casual' | 'annual' | 'unpaid' | 'emergency';
//   from: string;
//   to: string;
//   totalDays: number;
//   reason: string;
//   status: 'pending' | 'approved' | 'rejected';
//   reviewedBy?: string;
//   reviewedAt?: string;
//   reviewNote?: string;
//   createdAt: string;
//   updatedAt: string;
// }

// export interface LeaveFilters {
//   status?: string;
//   staffId?: string;
//   from?: string;
//   to?: string;
// }

// export interface CreateLeaveInput {
//   staffId: string;
//   type: LeaveRequest['type'];
//   from: string;
//   to: string;
//   reason: string;
// }

// export interface ReviewLeaveInput {
//   status: 'approved' | 'rejected';
//   reviewNote?: string;
// }

// // ── Service ──────────────────────────────────────────────────────────────────

// export const leaveService = {
//   /** List leave requests with filters */
//   getAll: async (params?: LeaveFilters): Promise<LeaveRequest[]> => {
//     const { data } = await api.get(LEAVE_API, { params });
//     return data.data;
//   },

//   /** Create a new leave request */
//   create: async (input: CreateLeaveInput): Promise<LeaveRequest> => {
//     const { data } = await api.post(LEAVE_API, input);
//     return data.data;
//   },

//   /** Review (approve / reject) a leave request */
//   review: async (id: string, input: ReviewLeaveInput): Promise<LeaveRequest> => {
//     const { data } = await api.patch(`${LEAVE_API}/${id}/review`, input);
//     return data.data;
//   },
// };


// import api from '../config/api';

// const LEAVE_API = '/leaves';

// export type LeaveType =
//   | 'annual'
//   | 'sick'
//   | 'casual'
//   | 'unpaid'
//   | 'emergency'
//   | 'maternity'
//   | 'paternity';

// export type LeaveStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

// export interface LeaveUserLite {
//   _id: string;
//   name?: string;
//   email?: string;
//   role?: string;
//   phone?: string;
// }

// export interface LeaveStaffLite {
//   _id: string;
//   name?: string;
//   employeeCode?: string;
//   userId?: string | LeaveUserLite;
//   branchId?: string;
// }

// export interface LeaveRequest {
//   _id: string;
//   staffProfileId: string | LeaveStaffLite;
//   userId?: string | LeaveUserLite;
//   restaurantId?: string;
//   branchId?: string;
//   leaveType: LeaveType;
//   dateFrom: string;
//   dateTo: string;
//   totalDays: number;
//   reason: string;
//   status: LeaveStatus;
//   reviewedBy?: string | LeaveUserLite;
//   reviewedAt?: string;
//   rejectionReason?: string;
//   isPaid: boolean;
//   createdAt: string;
//   updatedAt: string;
// }

// export interface LeavePagination {
//   total: number;
//   page: number;
//   limit: number;
//   pages: number;
// }

// export interface LeaveListResponse {
//   leaves: LeaveRequest[];
//   pagination: LeavePagination;
// }

// export interface LeaveFilters {
//   staffProfileId?: string;
//   status?: LeaveStatus;
//   startDate?: string;
//   endDate?: string;
//   page?: number;
//   limit?: number;
//   sortBy?: string;
//   sortOrder?: 'asc' | 'desc';
// }

// export interface CreateLeaveInput {
//   staffProfileId?: string;
//   leaveType: LeaveType;
//   dateFrom: string;
//   dateTo: string;
//   reason: string;
//   isPaid?: boolean;
// }

// export interface ReviewLeaveInput {
//   isPaid?: boolean;
//   rejectionReason?: string;
// }

// function unwrapApiData<T>(response: any): T {
//   return response?.data?.data ?? response?.data ?? response;
// }

// function cleanObject<T extends Record<string, any>>(obj: T): Partial<T> {
//   const cleaned: Record<string, any> = {};
//   for (const [key, value] of Object.entries(obj)) {
//     if (value !== '' && value !== null && value !== undefined) {
//       cleaned[key] = value;
//     }
//   }
//   return cleaned as Partial<T>;
// }

// function normalizeLeave(leave: any): LeaveRequest {
//   return {
//     ...leave,
//     isPaid: leave?.isPaid ?? true,
//   };
// }

// function normalizeLeaveList(payload: any): LeaveListResponse {
//   const source = Array.isArray(payload?.data)
//     ? payload.data
//     : Array.isArray(payload?.leaves)
//       ? payload.leaves
//       : [];

//   return {
//     leaves: source.map(normalizeLeave),
//     pagination: payload?.pagination || {
//       total: 0,
//       page: 1,
//       limit: 30,
//       pages: 0,
//     },
//   };
// }

// export const leaveService = {
//   getAll: async (params?: LeaveFilters): Promise<LeaveListResponse> => {
//     const { data } = await api.get(LEAVE_API, { params: cleanObject(params || {}) });
//     const payload = unwrapApiData<any>(data);
//     return normalizeLeaveList(payload);
//   },

//   create: async (input: CreateLeaveInput): Promise<LeaveRequest> => {
//     const { data } = await api.post(LEAVE_API, cleanObject(input));
//     const payload = unwrapApiData<any>(data);
//     return normalizeLeave(payload?.data ?? payload);
//   },

//   approve: async (id: string, input?: ReviewLeaveInput): Promise<LeaveRequest> => {
//     const { data } = await api.post(`${LEAVE_API}/${id}/approve`, cleanObject(input || {}));
//     const payload = unwrapApiData<any>(data);
//     return normalizeLeave(payload?.data ?? payload);
//   },

//   reject: async (id: string, input: ReviewLeaveInput): Promise<LeaveRequest> => {
//     const { data } = await api.post(`${LEAVE_API}/${id}/reject`, cleanObject(input));
//     const payload = unwrapApiData<any>(data);
//     return normalizeLeave(payload?.data ?? payload);
//   },

//   cancel: async (id: string): Promise<LeaveRequest> => {
//     const { data } = await api.post(`${LEAVE_API}/${id}/cancel`);
//     const payload = unwrapApiData<any>(data);
//     return normalizeLeave(payload?.data ?? payload);
//   },

//   update: async (id: string, input: Partial<CreateLeaveInput>): Promise<LeaveRequest> => {
//     const { data } = await api.patch(`${LEAVE_API}/${id}`, cleanObject(input));
//     const payload = unwrapApiData<any>(data);
//     return normalizeLeave(payload?.data ?? payload);
//   },

//   delete: async (id: string): Promise<void> => {
//     await api.delete(`${LEAVE_API}/${id}`);
//   },

//   getStats: async (): Promise<any> => {
//     const { data } = await api.get(`${LEAVE_API}/stats/by-type`);
//     const payload = unwrapApiData<any>(data);
//     return payload?.data ?? payload;
//   },

//   getUsedDays: async (params: {
//     staffProfileId: string;
//     year: number;
//     month: number;
//     leaveType?: string;
//   }): Promise<any> => {
//     const { data } = await api.get(`${LEAVE_API}/balance/used`, { params });
//     const payload = unwrapApiData<any>(data);
//     return payload?.data ?? payload;
//   },
// };



// import api from '../config/api';

// const LEAVE_API = '/leaves';

// export type LeaveType =
//   | 'annual'
//   | 'sick'
//   | 'casual'
//   | 'unpaid'
//   | 'emergency'
//   | 'maternity'
//   | 'paternity';

// export type LeaveStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

// export interface LeaveUserLite {
//   _id: string;
//   name?: string;
//   email?: string;
//   role?: string;
//   phone?: string;
// }

// export interface LeaveStaffLite {
//   _id: string;
//   name?: string;
//   employeeCode?: string;
//   userId?: string | LeaveUserLite;
//   branchId?: string;
// }

// export interface LeaveRequest {
//   _id: string;
//   staffProfileId: string | LeaveStaffLite;
//   userId?: string | LeaveUserLite;
//   restaurantId?: string;
//   branchId?: string;
//   leaveType: LeaveType;
//   dateFrom: string;
//   dateTo: string;
//   totalDays: number;
//   reason: string;
//   status: LeaveStatus;
//   reviewedBy?: string | LeaveUserLite;
//   reviewedAt?: string;
//   rejectionReason?: string;
//   isPaid: boolean;
//   createdAt: string;
//   updatedAt: string;
// }

// export interface LeavePagination {
//   total: number;
//   page: number;
//   limit: number;
//   pages: number;
// }

// export interface LeaveListResponse {
//   leaves: LeaveRequest[];
//   pagination: LeavePagination;
// }

// export interface LeaveFilters {
//   staffProfileId?: string;
//   status?: LeaveStatus;
//   startDate?: string;
//   endDate?: string;
//   page?: number;
//   limit?: number;
// }

// export interface CreateLeaveInput {
//   staffProfileId?: string;
//   leaveType: LeaveType;
//   dateFrom: string;
//   dateTo: string;
//   reason: string;
//   isPaid?: boolean;
// }

// export interface ReviewLeaveInput {
//   isPaid?: boolean;
//   rejectionReason?: string;
// }

// function cleanObject<T extends Record<string, any>>(obj: T): Partial<T> {
//   const cleaned: Record<string, any> = {};
//   for (const [key, value] of Object.entries(obj)) {
//     if (value !== '' && value !== null && value !== undefined) {
//       cleaned[key] = value;
//     }
//   }
//   return cleaned as Partial<T>;
// }

// function normalizeLeave(leave: any): LeaveRequest {
//   return {
//     ...leave,
//     isPaid: leave?.isPaid ?? false,
//   };
// }

// function normalizeLeaveList(apiResponse: any): LeaveListResponse {
//   const payload = apiResponse?.data ?? apiResponse ?? {};
//   const list = Array.isArray(payload?.data)
//     ? payload.data
//     : Array.isArray(payload?.leaves)
//       ? payload.leaves
//       : [];

//   return {
//     leaves: list.map(normalizeLeave),
//     pagination: payload?.pagination || {
//       total: 0,
//       page: 1,
//       limit: 30,
//       pages: 0,
//     },
//   };
// }

// export const leaveService = {
//   getAll: async (params?: LeaveFilters): Promise<LeaveListResponse> => {
//     const res = await api.get(LEAVE_API, { params: cleanObject(params || {}) });
//     return normalizeLeaveList(res.data);
//   },

//   create: async (input: CreateLeaveInput): Promise<LeaveRequest> => {
//     const res = await api.post(LEAVE_API, cleanObject(input));
//     return normalizeLeave(res.data?.data ?? res.data);
//   },

//   approve: async (id: string, input?: ReviewLeaveInput): Promise<LeaveRequest> => {
//     const res = await api.post(`${LEAVE_API}/${id}/approve`, cleanObject(input || {}));
//     return normalizeLeave(res.data?.data ?? res.data);
//   },

//   reject: async (id: string, input: ReviewLeaveInput): Promise<LeaveRequest> => {
//     const res = await api.post(`${LEAVE_API}/${id}/reject`, cleanObject(input));
//     return normalizeLeave(res.data?.data ?? res.data);
//   },

//   cancel: async (id: string): Promise<LeaveRequest> => {
//     const res = await api.post(`${LEAVE_API}/${id}/cancel`);
//     return normalizeLeave(res.data?.data ?? res.data);
//   },

//   update: async (id: string, input: Partial<CreateLeaveInput>): Promise<LeaveRequest> => {
//     const res = await api.patch(`${LEAVE_API}/${id}`, cleanObject(input));
//     return normalizeLeave(res.data?.data ?? res.data);
//   },

//   delete: async (id: string): Promise<void> => {
//     await api.delete(`${LEAVE_API}/${id}`);
//   },

//   getStats: async (): Promise<any> => {
//     const res = await api.get(`${LEAVE_API}/stats/by-type`);
//     return res.data?.data ?? res.data;
//   },

//   getUsedDays: async (params: {
//     staffProfileId: string;
//     year: number;
//     month: number;
//     leaveType?: string;
//   }): Promise<any> => {
//     const res = await api.get(`${LEAVE_API}/balance/used`, { params });
//     return res.data?.data ?? res.data;
//   },
// };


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