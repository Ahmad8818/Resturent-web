// Branch management types

export interface ILocation {
  latitude: number;
  longitude: number;
  address: string;
  city: string;
  zipCode?: string;
}

export interface IOperatingHours {
  dayOfWeek: number; // 0-6 (Sunday=0)
  openTime: string; // "09:00"
  closeTime: string; // "23:00"
}

export interface IContact {
  phone: string;
  email?: string;
}

export interface IBranch {
  _id: string;
  name: string;
  description?: string;
  location: ILocation;
  contact: IContact;
  totalCapacity: number;
  maxBookingDuration?: number;
  minBookingDuration?: number;
  bufferTime?: number;
  operatingHours: IOperatingHours[];
  isActive?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBranchInput {
  name: string;
  description?: string;
  location: ILocation;
  contact: IContact;
  totalCapacity: number;
  maxBookingDuration?: number;
  minBookingDuration?: number;
  bufferTime?: number;
  operatingHours: IOperatingHours[];
}

export interface UpdateBranchInput {
  name?: string;
  description?: string;
  location?: ILocation;
  contact?: IContact;
  totalCapacity?: number;
  maxBookingDuration?: number;
  minBookingDuration?: number;
  bufferTime?: number;
  operatingHours?: IOperatingHours[];
}

export interface BranchResponse {
  success: boolean;
  data: IBranch;
  message?: string;
}

export interface BranchesResponse {
  success: boolean;
  data: IBranch[];
  message?: string;
}
