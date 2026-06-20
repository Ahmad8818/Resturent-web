// import api from '../config/api';

// const STAFF_API = '/staff';

// // ── Types ────────────────────────────────────────────────────────────────────

// export interface StaffDocument {
//   _id: string;
//   name: string;
//   type: string;
//   url: string;
//   isVerified: boolean;
//   verifiedBy?: string;
//   verifiedAt?: string;
//   uploadedAt: string;
// }

// export interface StaffMember {
//   _id: string;
//   name: string;
//   email: string;
//   phone: string;
//   cnic: string;
//   position: string;
//   staffType: string;
//   userId:{
//     name:string;
//     phone:string
//   }
//   department?: string;
//   salary: number;
//   status: 'active' | 'inactive' | 'terminated' | 'on_leave';
//   joiningDate: string;
//   branchId: string;
//   address?: string;
//   emergencyContact?: string;
//   documents?: StaffDocument[];
//   createdAt: string;
//   updatedAt: string;
// }

// export interface StaffListResponse {
//   staff: StaffMember[];
//   total: number;
//   page: number;
//   limit: number;
// }

// export interface StaffFilters {
//   page?: number;
//   limit?: number;
//   search?: string;
//   status?: string;
//   position?: string;
//   branchId?: string;
// }

// export interface CreateStaffInput {
//   name: string;
//   email: string;
//   phone?: string;
//   cnic?: string;
//   position?: string;
//   department?: string;
//   salary?: number;
//   joiningDate?: string;
//   address?: string;
//   emergencyContact?: {
//     name?: string;
//     relationship?: string;
//     phone?: string;
//   };
//   // Manager-specific fields (used when admin creates manager)
//   managerScope?: 'restaurant' | 'branch';
//   branchId?: string;
// }

// export interface UpdateStaffInput extends Partial<CreateStaffInput> {
//   status?: StaffMember['status'];
// }

// export interface AddDocumentInput {
//   name: string;
//   type: string;
//   url: string;
// }

// // ── Service ──────────────────────────────────────────────────────────────────

// export const staffService = {
//   /** List staff with pagination, search, and filters */
//   getAll: async (params?: StaffFilters): Promise<StaffListResponse> => {
//     const { data } = await api.get(STAFF_API, { params });
//     return data.data;
//   },

//   /** Get a single staff member by ID */
//   getById: async (id: string): Promise<StaffMember> => {
//     const { data } = await api.get(`${STAFF_API}/${id}`);
//     return data.data;
//   },

//   /** Create a new staff profile */
//   create: async (input: CreateStaffInput): Promise<StaffMember> => {
//     const { data } = await api.post(STAFF_API, input);
//     return data.data;
//   },

//   /** Update an existing staff member */
//   update: async (id: string, input: UpdateStaffInput): Promise<StaffMember> => {
//     const { data } = await api.patch(`${STAFF_API}/${id}`, input);
//     return data.data;
//   },

//   /** Add a document to a staff member */
//   addDocument: async (staffId: string, input: AddDocumentInput): Promise<StaffDocument> => {
//     const { data } = await api.post(`${STAFF_API}/${staffId}/documents`, input);
//     return data.data;
//   },

//   /** Verify a staff document */
//   verifyDocument: async (staffId: string, docId: string): Promise<StaffDocument> => {
//     const { data } = await api.patch(`${STAFF_API}/${staffId}/documents/${docId}/verify`);
//     return data.data;
//   },
// };



// import api from '../config/api';

// const STAFF_API = '/staff';

// export type StaffRole =
//   | 'manager'
//   | 'waiter'
//   | 'chef'
//   | 'kitchen'
//   | 'delivery'
//   | 'cashier'
//   | 'cleaner'
//   | 'security'
//   | 'other';

// export type EmploymentType = 'full_time' | 'part_time' | 'contract' | 'probation';
// export type StaffStatus = 'active' | 'on_leave' | 'suspended' | 'terminated' | 'resigned';

// export interface StaffUserLite {
//   _id: string;
//   name: string;
//   email: string;
//   phone?: string;
//   role?: string;
//   status?: 'Active' | 'Inactive' | 'Suspended';
//   branchId?: string;
//   restaurantId?: string;
//   avatar?: {
//     url: string;
//     public_id: string;
//   };
// }

// export interface StaffDocument {
//   _id: string;
//   type: string;
//   label?: string;
//   number?: string;
//   imageUrl?: string;
//   imagePublicId?: string;
//   expiryDate?: string;
//   isVerified: boolean;
//   verifiedBy?: string;
//   verifiedAt?: string;
//   notes?: string;
// }

// export interface EmergencyContact {
//   name: string;
//   relationship: string;
//   phone: string;
// }

// export interface StaffMember {
//   _id: string;
//   userId?: StaffUserLite | string;
//   name?: string;
//   email?: string;
//   phone?: string;
//   role?: string;
//   employmentType?: EmploymentType;
//   employeeCode?: string;
//   joiningDate?: string;
//   status: StaffStatus;
//   salary?: number;
//   restaurantId?: string;
//   branchId?: string | { _id: string; name?: string };
//   address?: string;
//   city?: string;
//   cnic?: string;
//   dateOfBirth?: string;
//   gender?: 'male' | 'female' | 'other';
//   vehicleType?: string;
//   vehicleNumber?: string;
//   vehicleRegistration?: string;
//   emergencyContact?: EmergencyContact;
//   documents?: StaffDocument[];
//   notes?: string;
//   createdAt: string;
//   updatedAt: string;
// }

// export interface StaffListResponse {
//   staff: StaffMember[];
//   pagination: {
//     total: number;
//     page: number;
//     limit: number;
//     pages: number;
//   };
// }

// export interface StaffFilters {
//   page?: number;
//   limit?: number;
//   search?: string;
//   status?: string;
//   role?: string;
//   employmentType?: string;
//   sortBy?: string;
//   sortOrder?: 'asc' | 'desc';
//   branchId?: string;
// }

// export interface CreateStaffInput {
//   name: string;
//   email: string;
//   password: string;
//   phone?: string;
//   role: StaffRole;
//   branchId?: string;
//   employmentType?: EmploymentType;
//   joiningDate?: string;
//   salary?: number;
//   address?: string;
//   city?: string;
//   cnic?: string;
//   dateOfBirth?: string;
//   gender?: 'male' | 'female' | 'other';
//   vehicleType?: string;
//   vehicleNumber?: string;
//   vehicleRegistration?: string;
//   emergencyContact?: EmergencyContact;
//   notes?: string;
// }

// export interface UpdateStaffInput {
//   name?: string;
//   email?: string;
//   phone?: string;
//   role?: StaffRole;
//   employmentType?: EmploymentType;
//   joiningDate?: string;
//   salary?: number;
//   address?: string;
//   city?: string;
//   cnic?: string;
//   dateOfBirth?: string;
//   gender?: 'male' | 'female' | 'other';
//   vehicleType?: string;
//   vehicleNumber?: string;
//   vehicleRegistration?: string;
//   emergencyContact?: EmergencyContact;
//   notes?: string;
//   status?: StaffStatus;
// }

// export interface AddDocumentInput {
//   type: string;
//   label?: string;
//   number?: string;
//   imageUrl?: string;
//   imagePublicId?: string;
//   expiryDate?: string;
//   notes?: string;
// }

// export interface VerifyDocumentInput {
//   isVerified: boolean;
//   notes?: string;
// }

// function normalizeStaffMember(member: any): StaffMember {
//   const user = member?.userId && typeof member.userId === 'object' ? member.userId : null;
//   const branch = member?.branchId && typeof member.branchId === 'object' ? member.branchId : null;

//   return {
//     ...member,
//     name: member?.name ?? user?.name ?? '',
//     email: member?.email ?? user?.email ?? '',
//     phone: member?.phone ?? user?.phone ?? '',
//     role: member?.role ?? user?.role ?? '',
//     branchId: branch || member?.branchId,
//   };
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

// export const staffService = {
//   getAll: async (params?: StaffFilters): Promise<StaffListResponse> => {
//     const response = await api.get(STAFF_API, { params });
//     const payload = unwrapApiData<any>(response);

//     return {
//       staff: Array.isArray(payload?.staff) ? payload.staff.map(normalizeStaffMember) : [],
//       pagination: payload?.pagination || {
//         total: 0,
//         page: 1,
//         limit: 20,
//         pages: 0,
//       },
//     };
//   },

//   getById: async (id: string): Promise<StaffMember> => {
//     const response = await api.get(`${STAFF_API}/${id}`);
//     const payload = unwrapApiData<any>(response);
//     return normalizeStaffMember(payload?.data ?? payload);
//   },

//   create: async (
//     input: CreateStaffInput,
//   ): Promise<{ user?: any; staff: StaffMember; temporaryPassword?: string }> => {
//     const response = await api.post(STAFF_API, cleanObject(input));
//     const payload = unwrapApiData<any>(response);

//     return {
//       user: payload?.user ?? payload?.data?.user,
//       staff: normalizeStaffMember(payload?.staff ?? payload?.data?.staff ?? payload),
//       temporaryPassword: payload?.temporaryPassword ?? payload?.data?.temporaryPassword,
//     };
//   },

//   update: async (id: string, input: UpdateStaffInput): Promise<StaffMember> => {
//     const response = await api.patch(`${STAFF_API}/${id}`, cleanObject(input));
//     const payload = unwrapApiData<any>(response);
//     return normalizeStaffMember(payload?.data ?? payload);
//   },

//   delete: async (id: string): Promise<void> => {
//     await api.delete(`${STAFF_API}/${id}`);
//   },

//   addDocument: async (staffId: string, input: AddDocumentInput): Promise<StaffDocument> => {
//     const response = await api.post(`${STAFF_API}/${staffId}/documents`, cleanObject(input));
//     const payload = unwrapApiData<any>(response);
//     return payload?.data ?? payload;
//   },

//   verifyDocument: async (
//     staffId: string,
//     docId: string,
//     input: VerifyDocumentInput,
//   ): Promise<StaffDocument> => {
//     const response = await api.patch(`${STAFF_API}/${staffId}/documents/${docId}/verify`, input);
//     const payload = unwrapApiData<any>(response);
//     return payload?.data ?? payload;
//   },
// };

// export { normalizeStaffMember };


import api from '../config/api';

const STAFF_API = '/staff';

export type StaffRole =
  | 'manager'
  | 'waiter'
  | 'chef'
  | 'kitchen'
  | 'delivery'
  | 'cashier'
  | 'cleaner'
  | 'security'
  | 'other';

export type EmploymentType = 'full_time' | 'part_time' | 'contract' | 'probation';
export type StaffStatus = 'active' | 'on_leave' | 'suspended' | 'terminated' | 'resigned';

export interface StaffUserLite {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role?: string;
  status?: 'Active' | 'Inactive' | 'Suspended';
  branchId?: string;
  restaurantId?: string;
  managerScope?: 'restaurant' | 'branch';
  avatar?: {
    url: string;
    public_id: string;
  };
}

export interface StaffDocument {
  _id: string;
  type: string;
  label?: string;
  number?: string;
  imageUrl?: string;
  imagePublicId?: string;
  expiryDate?: string;
  isVerified: boolean;
  verifiedBy?: string;
  verifiedAt?: string;
  notes?: string;
}

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

// export interface StaffMember {
//   _id: string;
//   userId?: StaffUserLite | string;
//   name?: string;
//   email?: string;
//   phone?: string;
//   role?: string;
//   employeeCode?: string;
//   employmentType?: EmploymentType;
//   joiningDate?: string;
//   status: StaffStatus;
//   salary?: number;
//   restaurantId?: string;
//   branchId?: string | { _id: string; name?: string };
//   address?: string;
//   city?: string;
//   cnic?: string;
//   dateOfBirth?: string;
//   gender?: 'male' | 'female' | 'other';
//   vehicleType?: string;
//   vehicleNumber?: string;
//   vehicleRegistration?: string;
//   emergencyContact?: EmergencyContact;
//   documents?: StaffDocument[];
//   notes?: string;
//   currentShift?: {
//   assignmentId?: string;
//   shift?: {
//     _id:string;
//     name:string;
//     startTime:string;
//     endTime:string;
//   } | null;
// };
//   createdAt: string;
//   updatedAt: string;
// }

export interface StaffMember {
  _id: string;
  userId?: StaffUserLite | string;
  name?: string;
  email?: string;
  phone?: string;
  role?: string;
  employeeCode?: string;
  employmentType?: EmploymentType;
  joiningDate?: string;
  status: StaffStatus;
  salary?: number;
  restaurantId?: string;
  branchId?: string | { _id: string; name?: string };
  address?: string;
  city?: string;
  cnic?: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other';
  vehicleType?: string;
  vehicleNumber?: string;
  vehicleRegistration?: string;
  emergencyContact?: EmergencyContact;
  documents?: StaffDocument[];
  notes?: string;
  currentShift?: {
    assignmentId?: string;
    effectiveFrom?: string;
    effectiveTo?: string | null;
    shift?: {
      _id: string;
      name: string;
      startTime: string;
      endTime: string;
      shiftType?: string;
      workingDays?: number[];
    } | null;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export interface StaffListResponse {
  staff: StaffMember[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

export interface StaffFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  role?: string;
  employmentType?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  branchId?: string;
}

export interface CreateStaffInput {
  name: string;
  email: string;
  password?: string;
  phone?: string;
  role: StaffRole;
  branchId?: string;
  managerScope?: 'restaurant' | 'branch';
  employeeCode?: string;
  employmentType?: EmploymentType;
  joiningDate?: string;
  dateOfBirth?: string;
  salary?: number;
  address?: string;
  city?: string;
  cnic?: string;
  gender?: 'male' | 'female' | 'other';
  vehicleType?: string;
  vehicleNumber?: string;
  vehicleRegistration?: string;
  emergencyContact?: EmergencyContact;
  notes?: string;
}

export interface UpdateStaffInput extends Partial<CreateStaffInput> {
  status?: StaffStatus;
}

export interface AddDocumentInput {
  type: string;
  label?: string;
  number?: string;
  imageUrl?: string;
  imagePublicId?: string;
  expiryDate?: string;
  notes?: string;
}

export interface VerifyDocumentInput {
  isVerified: boolean;
  notes?: string;
}

function normalizeStaffMember(member: any): StaffMember {
  const user = member?.userId && typeof member.userId === 'object' ? member.userId : null;
  const branch = member?.branchId && typeof member.branchId === 'object' ? member.branchId : null;

  return {
    ...member,
    name: member?.name ?? user?.name ?? '',
    email: member?.email ?? user?.email ?? '',
    phone: member?.phone ?? user?.phone ?? '',
    role: member?.role ?? user?.role ?? '',
    branchId: branch || member?.branchId,
  };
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

export const staffService = {
  getAll: async (params?: StaffFilters): Promise<StaffListResponse> => {
    const response = await api.get(STAFF_API, { params });
    const payload = unwrapApiData<any>(response);

    return {
      staff: Array.isArray(payload?.staff) ? payload.staff.map(normalizeStaffMember) : [],
      pagination: payload?.pagination || {
        total: 0,
        page: 1,
        limit: 20,
        pages: 0,
      },
    };
  },

  getById: async (id: string): Promise<StaffMember> => {
    const response = await api.get(`${STAFF_API}/${id}`);
    const payload = unwrapApiData<any>(response);
    return normalizeStaffMember(payload?.data ?? payload);
  },

  create: async (
    input: CreateStaffInput,
  ): Promise<{ user?: any; staff: StaffMember; temporaryPassword?: string }> => {
    const response = await api.post(STAFF_API, cleanObject(input));
    const payload = unwrapApiData<any>(response);

    return {
      user: payload?.user ?? payload?.data?.user,
      staff: normalizeStaffMember(payload?.staff ?? payload?.data?.staff ?? payload),
      temporaryPassword: payload?.temporaryPassword ?? payload?.data?.temporaryPassword,
    };
  },

  update: async (id: string, input: UpdateStaffInput): Promise<StaffMember> => {
    const response = await api.patch(`${STAFF_API}/${id}`, cleanObject(input));
    const payload = unwrapApiData<any>(response);
    return normalizeStaffMember(payload?.data ?? payload);
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`${STAFF_API}/${id}`);
  },

  addDocument: async (staffId: string, input: AddDocumentInput): Promise<StaffDocument> => {
    const response = await api.post(`${STAFF_API}/${staffId}/documents`, cleanObject(input));
    const payload = unwrapApiData<any>(response);
    return payload?.data ?? payload;
  },

  verifyDocument: async (
    staffId: string,
    docId: string,
    input: VerifyDocumentInput,
  ): Promise<StaffDocument> => {
    const response = await api.patch(`${STAFF_API}/${staffId}/documents/${docId}/verify`, input);
    const payload = unwrapApiData<any>(response);
    return payload?.data ?? payload;
  },
};

export { normalizeStaffMember };