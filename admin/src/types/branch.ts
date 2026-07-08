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

// export interface IBranch {
//   _id: string;
//   name: string;
//   description?: string;
//   location: ILocation;
//   contact: IContact;
//   totalCapacity: number;
//   maxBookingDuration?: number;
//   minBookingDuration?: number;
//   bufferTime?: number;
//   operatingHours: IOperatingHours[];
//   isActive?: boolean;
//   createdAt: string;
//   updatedAt: string;
// }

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



// note: test code 

export interface ILocation {
  latitude: number;
  longitude: number;
  address: string;
  city: string;
  zipCode?: string;
}

export interface IContact {
  phone: string;
  email?: string;
}

export interface IOperatingHours {
  dayOfWeek: number;
  openTime: string;
  closeTime: string;
}

export interface IReservationSettings {
  enabled: boolean;
  slotInterval: number;
  maxAdvanceDays: number;
  reservationStartOffset: number;
  reservationEndOffset: number;
  minGuestsPerReservation: number;
  maxGuestsPerReservation: number;
}

export interface IBranch {
  _id: string;
  restaurantId: string;
  name: string;
  description?: string;
  location: ILocation;
  contact: IContact;
  totalCapacity: number;
  maxBookingDuration: number;
  minBookingDuration: number;
  bufferTime: number;
  operatingHours: IOperatingHours[];
  reservationSettings?: IReservationSettings;
  image?: {
    url: string;
    public_id: string;
  };
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateBranchInput {
  restaurantId: string;
  name: string;
  description?: string;
  location: ILocation;
  contact: IContact;
  totalCapacity: number;
  maxBookingDuration?: number;
  minBookingDuration?: number;
  bufferTime?: number;
  operatingHours: IOperatingHours[];
  reservationSettings?: IReservationSettings;
  image?: {
    url: string;
    public_id: string;
  };
}

export interface UpdateBranchInput extends Partial<CreateBranchInput> {}
