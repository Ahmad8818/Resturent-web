// import api from '../config/api';

// const ATTENDANCE_API = '/attendance';

// // ── Types ────────────────────────────────────────────────────────────────────

// export interface AttendanceRecord {
//   _id: string;
//   staffId: string;
//   staffName?: string;
//   branchId: string;
//   date: string;
//   checkIn: string;
//   checkOut?: string;
//   hoursWorked?: number;
//   status: 'present' | 'absent' | 'late' | 'half_day' | 'on_leave';
//   notes?: string;
//   isManual: boolean;
//   createdAt: string;
//   updatedAt: string;
// }

// export interface AttendanceFilters {
//   staffId?: string;
//   date?: string;
//   from?: string;
//   to?: string;
//   branchId?: string;
// }

// export interface CheckInInput {
//   staffId: string;
//   notes?: string;
// }

// export interface CheckOutInput {
//   notes?: string;
// }

// export interface ManualAttendanceInput {
//   staffId: string;
//   date: string;
//   checkIn: string;
//   checkOut?: string;
//   status: AttendanceRecord['status'];
//   notes?: string;
// }

// // ── Service ──────────────────────────────────────────────────────────────────

// export const attendanceService = {
//   /** List attendance records with filters */
//   getAll: async (params?: AttendanceFilters): Promise<AttendanceRecord[]> => {
//     const { data } = await api.get(ATTENDANCE_API, { params });
//     return data.data;
//   },

//   /** Staff check-in */
//   checkIn: async (input: CheckInInput): Promise<AttendanceRecord> => {
//     const { data } = await api.post(`${ATTENDANCE_API}/check-in`, input);
//     return data.data;
//   },

//   /** Staff check-out */
//   checkOut: async (id: string, input?: CheckOutInput): Promise<AttendanceRecord> => {
//     const { data } = await api.post(`${ATTENDANCE_API}/${id}/check-out`, input);
//     return data.data;
//   },

//   /** Manual attendance entry */
//   manualEntry: async (input: ManualAttendanceInput): Promise<AttendanceRecord> => {
//     const { data } = await api.post(`${ATTENDANCE_API}/manual`, input);
//     return data.data;
//   },
// };


// import api from '../config/api';

// const ATTENDANCE_API = '/attendance';

// export type AttendanceStatus =
//   | 'present'
//   | 'absent'
//   | 'late'
//   | 'half_day'
//   | 'on_leave'
//   | 'holiday'
//   | 'sick';

// export interface AttendanceStaffLite {
//   _id: string;
//   name?: string;
//   employeeCode?: string;
//   branchId?: string;
//   userId?:
//     | string
//     | {
//         _id: string;
//         name?: string;
//         email?: string;
//         phone?: string;
//         role?: string;
//         avatar?: {
//           url?: string;
//           public_id?: string;
//         };
//       };
// }

// export interface AttendanceShiftLite {
//   _id: string;
//   name: string;
//   startTime: string;
//   endTime: string;
//   shiftType?: string;
//   workingDays?: number[];
//   isActive?: boolean;
// }

// export interface AttendanceRecord {
//   _id: string;
//   staffProfileId: string | AttendanceStaffLite;
//   userId?:
//     | string
//     | {
//         _id: string;
//         name?: string;
//         email?: string;
//         phone?: string;
//         role?: string;
//         avatar?: {
//           url?: string;
//           public_id?: string;
//         };
//       };
//   restaurantId?: string;
//   branchId: string | { _id: string; name?: string };
//   shiftId?: string | AttendanceShiftLite;
//   date: string;
//   checkIn?: string;
//   checkOut?: string;
//   status: AttendanceStatus;
//   lateMinutes?: number;
//   overtimeMinutes?: number;
//   workingHours?: number;
//   isManualEntry?: boolean;
//   manualEntryBy?: string | { _id: string; name?: string; email?: string };
//   notes?: string;
//   createdAt: string;
//   updatedAt: string;
// }

// export interface AttendancePagination {
//   total: number;
//   page: number;
//   limit: number;
//   pages: number;
// }

// export interface AttendanceListResponse {
//   attendance: AttendanceRecord[];
//   pagination: AttendancePagination;
// }

// export interface AttendanceFilters {
//   staffProfileId?: string;
//   date?: string;
//   startDate?: string;
//   endDate?: string;
//   status?: AttendanceStatus;
//   page?: number;
//   limit?: number;
//   sortBy?: string;
//   sortOrder?: 'asc' | 'desc';
//   branchId?: string;
// }

// export interface CheckInInput {
//   staffProfileId: string;
//   userId: string;
//   date: string;
//   checkIn?: string;
//   status?: AttendanceStatus;
//   notes?: string;
// }

// export interface CheckOutInput {
//   checkOutTime?: string;
// }

// export interface ManualAttendanceInput {
//   staffProfileId: string;
//   userId: string;
//   date: string;
//   checkIn: string;
//   checkOut?: string;
//   status: AttendanceStatus;
//   notes?: string;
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

// function normalizeAttendanceRecord(record: any): AttendanceRecord {
//   const staff =
//     record?.staffProfileId && typeof record.staffProfileId === 'object'
//       ? record.staffProfileId
//       : record?.staffProfileId;

//   const user =
//     record?.userId && typeof record.userId === 'object'
//       ? record.userId
//       : record?.userId;

//   const shift =
//     record?.shiftId && typeof record.shiftId === 'object'
//       ? record.shiftId
//       : record?.shiftId;

//   const manualEntryBy =
//     record?.manualEntryBy && typeof record.manualEntryBy === 'object'
//       ? record.manualEntryBy
//       : record?.manualEntryBy;

//   return {
//     ...record,
//     staffProfileId: staff,
//     userId: user,
//     shiftId: shift,
//     manualEntryBy,
//   };
// }

// export const attendanceService = {
//   getAll: async (params?: AttendanceFilters): Promise<AttendanceListResponse> => {
//     const { data } = await api.get(ATTENDANCE_API, { params });

//     const payload = data?.data ?? data;
//     const records = Array.isArray(payload?.data)
//       ? payload.data.map(normalizeAttendanceRecord)
//       : [];

//     return {
//       attendance: records,
//       pagination: payload?.pagination || {
//         total: 0,
//         page: 1,
//         limit: 30,
//         pages: 0,
//       },
//     };
//   },

//   checkIn: async (input: CheckInInput): Promise<AttendanceRecord> => {
//     const { data } = await api.post(
//       ATTENDANCE_API,
//       cleanObject({
//         ...input,
//         status: input.status || 'present',
//       }),
//     );

//     const payload = data?.data ?? data;
//     return normalizeAttendanceRecord(payload?.data ?? payload);
//   },

//   checkOut: async (id: string, input?: CheckOutInput): Promise<AttendanceRecord> => {
//     const { data } = await api.post(
//       `${ATTENDANCE_API}/${id}/check-out`,
//       cleanObject(input || {}),
//     );

//     const payload = data?.data ?? data;
//     return normalizeAttendanceRecord(payload?.data ?? payload);
//   },

//   manualEntry: async (input: ManualAttendanceInput): Promise<AttendanceRecord> => {
//     const { data } = await api.post(
//       `${ATTENDANCE_API}/manual/entry`,
//       cleanObject(input),
//     );

//     const payload = data?.data ?? data;
//     return normalizeAttendanceRecord(payload?.data ?? payload);
//   },
// };



import api from '../config/api';

const ATTENDANCE_API = '/attendance';

export type AttendanceStatus =
  | 'present'
  | 'absent'
  | 'late'
  | 'half_day'
  | 'on_leave'
  | 'holiday'
  | 'sick';

export interface AttendanceStaffLite {
  _id: string;
  name?: string;
  employeeCode?: string;
  branchId?: string;
  userId?:
    | string
    | {
        _id: string;
        name?: string;
        email?: string;
        phone?: string;
        role?: string;
        avatar?: {
          url?: string;
          public_id?: string;
        };
      };
}

export interface AttendanceShiftSnapshot {
  shiftId: string;
  shiftName?: string;
  shiftType?: string;
  startTime: string;
  endTime: string;
  breakMinutes: number;
  lateGraceMinutes: number;
  overtimeAllowedAfterMinutes: number;
}

export interface AttendanceShiftLite {
  _id: string;
  name: string;
  startTime: string;
  endTime: string;
  shiftType?: string;
  workingDays?: number[];
  isActive?: boolean;
  breakMinutes?: number;
  lateGraceMinutes?: number;
  overtimeAllowedAfterMinutes?: number;
}

export interface AttendanceRecord {
  _id: string;
  staffProfileId: string | AttendanceStaffLite;
  userId?:
    | string
    | {
        _id: string;
        name?: string;
        email?: string;
        phone?: string;
        role?: string;
        avatar?: {
          url?: string;
          public_id?: string;
        };
      };
  restaurantId?: string;
  branchId: string | { _id: string; name?: string };
  shiftId?: string | AttendanceShiftLite;
  shiftSnapshot?: AttendanceShiftSnapshot | null;
  date: string;
  checkIn?: string | null;
  checkOut?: string | null;
  scheduledStart?: string | null;
  scheduledEnd?: string | null;
  status: AttendanceStatus;
  lateMinutes?: number;
  overtimeMinutes?: number;
  grossWorkingMinutes?: number;
  breakMinutesApplied?: number;
  netWorkingMinutes?: number;
  workingHours?: number;
  isManualEntry?: boolean;
  manualEntryBy?: string | { _id: string; name?: string; email?: string };
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AttendancePagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface AttendanceListResponse {
  attendance: AttendanceRecord[];
  pagination: AttendancePagination;
}

export interface AttendanceFilters {
  staffProfileId?: string;
  date?: string;
  startDate?: string;
  endDate?: string;
  status?: AttendanceStatus;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CheckInInput {
  staffProfileId: string;
  userId: string;
  date: string;
  checkIn?: string;
  status?: AttendanceStatus;
  notes?: string;
}

export interface CheckOutInput {
  checkOutTime?: string;
}

export interface ManualAttendanceInput {
  staffProfileId: string;
  userId: string;
  date: string;
  checkIn: string;
  checkOut?: string;
  status: AttendanceStatus;
  notes?: string;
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

function normalizeAttendanceRecord(record: any): AttendanceRecord {
  const staff =
    record?.staffProfileId && typeof record.staffProfileId === 'object'
      ? record.staffProfileId
      : record?.staffProfileId;

  const user =
    record?.userId && typeof record.userId === 'object'
      ? record.userId
      : record?.userId;

  const shift =
    record?.shiftId && typeof record.shiftId === 'object'
      ? record.shiftId
      : record?.shiftId;

  const snapshot =
    record?.shiftSnapshot && typeof record.shiftSnapshot === 'object'
      ? record.shiftSnapshot
      : record?.shiftSnapshot || null;

  const manualEntryBy =
    record?.manualEntryBy && typeof record.manualEntryBy === 'object'
      ? record.manualEntryBy
      : record?.manualEntryBy;

  return {
    ...record,
    staffProfileId: staff,
    userId: user,
    shiftId: shift,
    shiftSnapshot: snapshot,
    manualEntryBy,
    lateMinutes: record?.lateMinutes ?? 0,
    overtimeMinutes: record?.overtimeMinutes ?? 0,
    grossWorkingMinutes: record?.grossWorkingMinutes ?? 0,
    breakMinutesApplied: record?.breakMinutesApplied ?? 0,
    netWorkingMinutes: record?.netWorkingMinutes ?? 0,
    workingHours: record?.workingHours ?? 0,
    isManualEntry: record?.isManualEntry ?? false,
  };
}

function normalizeAttendanceList(payload: any): AttendanceListResponse {
  const attendanceSource = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload?.attendance)
      ? payload.attendance
      : Array.isArray(payload)
        ? payload
        : [];

  return {
    attendance: attendanceSource.map(normalizeAttendanceRecord),
    pagination: payload?.pagination || {
      total: 0,
      page: 1,
      limit: 30,
      pages: 0,
    },
  };
}

export const attendanceService = {
  getAll: async (params?: AttendanceFilters): Promise<AttendanceListResponse> => {
    const { data } = await api.get(ATTENDANCE_API, {
      params: cleanObject(params || {}),
    });

    const payload = unwrapApiData<any>(data);
    return normalizeAttendanceList(payload);
  },

  checkIn: async (input: CheckInInput): Promise<AttendanceRecord> => {
    const { data } = await api.post(
      ATTENDANCE_API,
      cleanObject({
        ...input,
        status: input.status || 'present',
      }),
    );

    const payload = unwrapApiData<any>(data);
    return normalizeAttendanceRecord(payload?.data ?? payload);
  },

  checkOut: async (id: string, input?: CheckOutInput): Promise<AttendanceRecord> => {
    const { data } = await api.post(
      `${ATTENDANCE_API}/${id}/check-out`,
      cleanObject(input || {}),
    );

    const payload = unwrapApiData<any>(data);
    return normalizeAttendanceRecord(payload?.data ?? payload);
  },

  manualEntry: async (input: ManualAttendanceInput): Promise<AttendanceRecord> => {
    const { data } = await api.post(
      `${ATTENDANCE_API}/manual/entry`,
      cleanObject(input),
    );

    const payload = unwrapApiData<any>(data);
    return normalizeAttendanceRecord(payload?.data ?? payload);
  },
};