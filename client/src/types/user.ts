export interface IAddress {
  street?: string;
  city?: string;
  state?: string;
  zipCode?: string;
}

export interface IAvatar {
  url: string;
  public_id: string;
}

export interface IUser {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  phone?: string;
  avatar?: IAvatar;
  address?: IAddress;
  verify_email: boolean;
  status: 'Active' | 'Inactive' | 'Suspended';
  signUpWithGoogle: boolean;
  createdAt: string;
  updatedAt: string;
}
