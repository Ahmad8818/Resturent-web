// import React, { useState } from 'react';
// import { Plus, Edit, Trash2, Clock, MapPin, Phone, Users, Loader2, X } from 'lucide-react';
// import { IBranch, CreateBranchInput, UpdateBranchInput, IOperatingHours, ILocation, IContact } from '../types/branch';
// import toast from 'react-hot-toast';

// const DAYS = [
//   { value: 0, label: 'Sunday' },
//   { value: 1, label: 'Monday' },
//   { value: 2, label: 'Tuesday' },
//   { value: 3, label: 'Wednesday' },
//   { value: 4, label: 'Thursday' },
//   { value: 5, label: 'Friday' },
//   { value: 6, label: 'Saturday' },
// ];

// interface AddBranchModalProps {
//   isOpen: boolean;
//   onClose: () => void;
//   onSubmit: (data: CreateBranchInput | UpdateBranchInput) => Promise<void>;
//   editingBranch?: IBranch | null;
//   isLoading?: boolean;
// }

// const getDefaultOperatingHours = (): IOperatingHours[] =>
//   DAYS.map((day) => ({
//     dayOfWeek: day.value,
//     openTime: '11:00',
//     closeTime: '23:00',
//   }));

// const getDefaultLocation = (): ILocation => ({
//   latitude: 0,
//   longitude: 0,
//   address: '',
//   city: '',
// });

// export const AddBranchModal: React.FC<AddBranchModalProps> = ({
//   isOpen,
//   onClose,
//   onSubmit,
//   editingBranch,
//   isLoading = false,
// }) => {
//   const [formData, setFormData] = useState<CreateBranchInput>(
//     editingBranch
//       ? {
//           name: editingBranch.name,
//           description: editingBranch.description || '',
//           location: editingBranch.location,
//           contact: editingBranch.contact,
//           totalCapacity: editingBranch.totalCapacity,
//           operatingHours: editingBranch.operatingHours,
//         }
//       : {
//           name: '',
//           description: '',
//           location: getDefaultLocation(),
//           contact: { phone: '', email: '' },
//           totalCapacity: 50,
//           operatingHours: getDefaultOperatingHours(),
//         }
//   );

//   const [errors, setErrors] = useState<Record<string, string>>({});

//   const validateForm = () => {
//     const newErrors: Record<string, string> = {};

//     if (!formData.name.trim()) newErrors.name = 'Branch name is required';
//     if (!formData.location.address.trim()) newErrors['location.address'] = 'Address is required';
//     if (!formData.location.city.trim()) newErrors['location.city'] = 'City is required';
//     if (!formData.location.latitude) newErrors['location.latitude'] = 'Latitude is required';
//     if (!formData.location.longitude) newErrors['location.longitude'] = 'Longitude is required';
//     if (!formData.contact.phone.trim()) newErrors['contact.phone'] = 'Phone is required';
//     if (formData.totalCapacity < 1) newErrors.totalCapacity = 'Capacity must be at least 1';

//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();

//     if (!validateForm()) return;

//     try {
//       await onSubmit(formData);
//       handleClose();
//     } catch (error: any) {
//       // Parse API validation errors and display them in the form
//       if (error.response?.data?.error?.errors) {
//         const apiErrors: Record<string, string> = {};
//         const errorObj = error.response.data.error.errors;
        
//         // Map API error paths to form field names
//         Object.entries(errorObj).forEach(([path, errorItem]: [string, any]) => {
//           // Handle nested paths like "contact.phone" or "location.address"
//           const fieldPath = path.replace(/\.\d+$/, ''); // Remove array indices if any
//           apiErrors[fieldPath] = errorItem.message || 'Validation error';
//         });
        
//         setErrors(apiErrors);
//         toast.error('Please fix the errors below', { duration: 3000 });
//       } else {
//         // For non-validation errors, show generic error toast
//         const message = error.response?.data?.message || 'Failed to save branch';
//         toast.error(message);
//       }
//     }
//   };

//   const handleClose = () => {
//     setFormData({
//       name: '',
//       description: '',
//       location: getDefaultLocation(),
//       contact: { phone: '', email: '' },
//       totalCapacity: 50,
//       operatingHours: getDefaultOperatingHours(),
//     });
//     setErrors({});
//     onClose();
//   };

//   const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
//     const { name, value } = e.target;
    
//     if (name.startsWith('location.')) {
//       const field = name.split('.')[1];
//       setFormData((prev) => ({
//         ...prev,
//         location: {
//           ...prev.location,
//           [field]: field === 'latitude' || field === 'longitude' ? parseFloat(value) || 0 : value,
//         },
//       }));
//     } else if (name.startsWith('contact.')) {
//       const field = name.split('.')[1];
//       setFormData((prev) => ({
//         ...prev,
//         contact: {
//           ...prev.contact,
//           [field]: value,
//         },
//       }));
//     } else if (name === 'totalCapacity') {
//       setFormData((prev) => ({
//         ...prev,
//         totalCapacity: parseInt(value) || 0,
//       }));
//     } else {
//       setFormData((prev) => ({
//         ...prev,
//         [name]: value,
//       }));
//     }
    
//     // Clear error for this field when user starts editing
//     if (errors[name]) {
//       setErrors((prev) => ({
//         ...prev,
//         [name]: '',
//       }));
//     }
//   };

//   const handleOperatingHourChange = (dayOfWeek: number, field: 'openTime' | 'closeTime', value: string) => {
//     setFormData((prev) => ({
//       ...prev,
//       operatingHours: prev.operatingHours.map((hour) =>
//         hour.dayOfWeek === dayOfWeek ? { ...hour, [field]: value } : hour
//       ),
//     }));
//   };

//   if (!isOpen) return null;

//   return (
//     <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
//       <div className="bg-slate-900 rounded-lg border border-slate-700 max-w-3xl w-full max-h-[95vh] overflow-y-auto">
//         {/* Header */}
//         <div className="flex items-center justify-between p-6 border-b border-slate-700 sticky top-0 bg-slate-900">
//           <h2 className="text-xl font-semibold text-white">
//             {editingBranch ? 'Edit Branch' : 'Add New Branch'}
//           </h2>
//           <button
//             onClick={handleClose}
//             disabled={isLoading}
//             className="p-1 hover:bg-slate-800 rounded-lg transition"
//           >
//             <X size={20} className="text-slate-400" />
//           </button>
//         </div>

//         {/* Form */}
//         <form onSubmit={handleSubmit} className="p-6 space-y-6">
//           {/* Basic Info */}
//           <div className="space-y-3">
//             <h3 className="text-sm font-semibold text-slate-300">Branch Information</h3>

//             {/* Branch Name */}
//             <div>
//               <label className="block text-sm text-slate-300 mb-1">Branch Name *</label>
//               <input
//                 type="text"
//                 name="name"
//                 value={formData.name}
//                 onChange={handleInputChange}
//                 placeholder="e.g., Downtown Branch"
//                 className={`w-full px-3 py-2 bg-slate-800 border rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 ${
//                   errors.name ? 'border-red-500 focus:ring-red-500' : 'border-slate-700 focus:ring-indigo-500'
//                 }`}
//                 disabled={isLoading}
//               />
//               {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
//             </div>

//             {/* Description */}
//             <div>
//               <label className="block text-sm text-slate-300 mb-1">Description</label>
//               <textarea
//                 name="description"
//                 value={formData.description}
//                 onChange={handleInputChange}
//                 placeholder="Branch description..."
//                 rows={2}
//                 className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
//                 disabled={isLoading}
//               />
//             </div>
//           </div>

//           {/* Location */}
//           <div className="space-y-3 pt-4 border-t border-slate-700">
//             <h3 className="text-sm font-semibold text-slate-300">Location Details</h3>

//             {/* Address & City */}
//             <div className="grid grid-cols-2 gap-3">
//               <div>
//                 <label className="block text-sm text-slate-300 mb-1">Address *</label>
//                 <input
//                   type="text"
//                   name="location.address"
//                   value={formData.location.address}
//                   onChange={handleInputChange}
//                   placeholder="e.g., 123 Main Street"
//                   className={`w-full px-3 py-2 bg-slate-800 border rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 ${
//                     errors['location.address'] ? 'border-red-500 focus:ring-red-500' : 'border-slate-700 focus:ring-indigo-500'
//                   }`}
//                   disabled={isLoading}
//                 />
//                 {errors['location.address'] && <p className="text-red-500 text-xs mt-1">{errors['location.address']}</p>}
//               </div>

//               <div>
//                 <label className="block text-sm text-slate-300 mb-1">City *</label>
//                 <input
//                   type="text"
//                   name="location.city"
//                   value={formData.location.city}
//                   onChange={handleInputChange}
//                   placeholder="e.g., Riyadh"
//                   className={`w-full px-3 py-2 bg-slate-800 border rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 ${
//                     errors['location.city'] ? 'border-red-500 focus:ring-red-500' : 'border-slate-700 focus:ring-indigo-500'
//                   }`}
//                   disabled={isLoading}
//                 />
//                 {errors['location.city'] && <p className="text-red-500 text-xs mt-1">{errors['location.city']}</p>}
//               </div>
//             </div>

//             {/* Latitude & Longitude */}
//             <div className="grid grid-cols-2 gap-3">
//               <div>
//                 <label className="block text-sm text-slate-300 mb-1">Latitude *</label>
//                 <input
//                   type="number"
//                   name="location.latitude"
//                   value={formData.location.latitude}
//                   onChange={handleInputChange}
//                   placeholder="e.g., 24.7136"
//                   step="0.0001"
//                   className={`w-full px-3 py-2 bg-slate-800 border rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 ${
//                     errors['location.latitude'] ? 'border-red-500 focus:ring-red-500' : 'border-slate-700 focus:ring-indigo-500'
//                   }`}
//                   disabled={isLoading}
//                 />
//                 {errors['location.latitude'] && <p className="text-red-500 text-xs mt-1">{errors['location.latitude']}</p>}
//               </div>

//               <div>
//                 <label className="block text-sm text-slate-300 mb-1">Longitude *</label>
//                 <input
//                   type="number"
//                   name="location.longitude"
//                   value={formData.location.longitude}
//                   onChange={handleInputChange}
//                   placeholder="e.g., 46.6753"
//                   step="0.0001"
//                   className={`w-full px-3 py-2 bg-slate-800 border rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 ${
//                     errors['location.longitude'] ? 'border-red-500 focus:ring-red-500' : 'border-slate-700 focus:ring-indigo-500'
//                   }`}
//                   disabled={isLoading}
//                 />
//                 {errors['location.longitude'] && <p className="text-red-500 text-xs mt-1">{errors['location.longitude']}</p>}
//               </div>
//             </div>

//             {/* Zip Code */}
//             <div>
//               <label className="block text-sm text-slate-300 mb-1">Zip Code</label>
//               <input
//                 type="text"
//                 name="location.zipCode"
//                 value={formData.location.zipCode || ''}
//                 onChange={handleInputChange}
//                 placeholder="e.g., 12345"
//                 className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
//                 disabled={isLoading}
//               />
//             </div>
//           </div>

//           {/* Contact Information */}
//           <div className="space-y-3 pt-4 border-t border-slate-700">
//             <h3 className="text-sm font-semibold text-slate-300">Contact Information</h3>

//             <div className="grid grid-cols-2 gap-3">
//               <div>
//                 <label className="block text-sm text-slate-300 mb-1">Phone *</label>
//                 <input
//                   type="tel"
//                   name="contact.phone"
//                   value={formData.contact.phone}
//                   onChange={handleInputChange}
//                   placeholder="+966 50 123 4567"
//                   className={`w-full px-3 py-2 bg-slate-800 border rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 ${
//                     errors['contact.phone'] ? 'border-red-500 focus:ring-red-500' : 'border-slate-700 focus:ring-indigo-500'
//                   }`}
//                   disabled={isLoading}
//                 />
//                 {errors['contact.phone'] && <p className="text-red-500 text-xs mt-1">{errors['contact.phone']}</p>}
//                 {!errors['contact.phone'] && <p className="text-slate-500 text-xs mt-1">Include +, spaces, hyphens (10-15 digits)</p>}
//               </div>

//               <div>
//                 <label className="block text-sm text-slate-300 mb-1">Email</label>
//                 <input
//                   type="email"
//                   name="contact.email"
//                   value={formData.contact.email}
//                   onChange={handleInputChange}
//                   placeholder="branch@restaurant.com"
//                   className={`w-full px-3 py-2 bg-slate-800 border rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 ${
//                     errors['contact.email'] ? 'border-red-500 focus:ring-red-500' : 'border-slate-700 focus:ring-indigo-500'
//                   }`}
//                   disabled={isLoading}
//                 />
//                 {errors['contact.email'] && <p className="text-red-500 text-xs mt-1">{errors['contact.email']}</p>}
//               </div>
//             </div>
//           </div>

//           {/* Capacity */}
//           <div className="pt-4 border-t border-slate-700">
//             <label className="block text-sm text-slate-300 mb-1">Total Seating Capacity *</label>
//             <input
//               type="number"
//               name="totalCapacity"
//               value={formData.totalCapacity}
//               onChange={handleInputChange}
//               min="1"
//               max="500"
//               className={`w-full px-3 py-2 bg-slate-800 border rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 ${
//                 errors.totalCapacity ? 'border-red-500 focus:ring-red-500' : 'border-slate-700 focus:ring-indigo-500'
//               }`}
//               disabled={isLoading}
//             />
//             {errors.totalCapacity && <p className="text-red-500 text-xs mt-1">{errors.totalCapacity}</p>}
//           </div>

//           {/* Operating Hours */}
//           <div className="space-y-3 pt-4 border-t border-slate-700">
//             <h3 className="text-sm font-semibold text-slate-300">Operating Hours</h3>
//             <div className="space-y-3">
//               {formData.operatingHours.map((hour) => {
//                 const dayLabel = DAYS.find((d) => d.value === hour.dayOfWeek)?.label || 'Day';
//                 return (
//                   <div key={hour.dayOfWeek} className="flex items-center gap-3">
//                     <label className="w-24 text-sm text-slate-300 font-medium">{dayLabel}</label>
//                     <div className="flex gap-2 items-center flex-1">
//                       <input
//                         type="time"
//                         value={hour.openTime}
//                         onChange={(e) => handleOperatingHourChange(hour.dayOfWeek, 'openTime', e.target.value)}
//                         className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
//                         disabled={isLoading}
//                       />
//                       <span className="text-slate-500">to</span>
//                       <input
//                         type="time"
//                         value={hour.closeTime}
//                         onChange={(e) => handleOperatingHourChange(hour.dayOfWeek, 'closeTime', e.target.value)}
//                         className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
//                         disabled={isLoading}
//                       />
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           </div>

//           {/* Submit Button */}
//           <div className="flex gap-3 pt-6 border-t border-slate-700">
//             <button
//               type="submit"
//               disabled={isLoading}
//               className="flex-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition disabled:opacity-50 flex items-center justify-center gap-2"
//             >
//               {isLoading && <Loader2 size={16} className="animate-spin" />}
//               {editingBranch ? 'Update Branch' : 'Create Branch'}
//             </button>
//             <button
//               type="button"
//               onClick={handleClose}
//               disabled={isLoading}
//               className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition"
//             >
//               Cancel
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// };

// export const BranchCard: React.FC<{
//   branch: IBranch;
//   onEdit: (branch: IBranch) => void;
//   onDelete: (id: string) => void;
//   isDeleting?: boolean;
// }> = ({ branch, onEdit, onDelete, isDeleting }) => {
//   const getToday = () => {
//     const today = new Date().getDay();
//     const hour = branch.operatingHours.find((h) => h.dayOfWeek === today);
//     return hour ? `${hour.openTime} - ${hour.closeTime}` : 'Closed';
//   };

//   return (
//     <div className="bg-slate-800 rounded-lg border border-slate-700 p-6 hover:border-slate-600 transition">
//       {/* Header */}
//       <div className="flex items-start justify-between mb-4">
//         <div>
//           <h3 className="text-lg font-semibold text-white">{branch.name}</h3>
//           <p className="text-sm text-slate-400 mt-1">ID: {branch._id}</p>
//         </div>
//         <div className="flex gap-2">
//           <button
//             onClick={() => onEdit(branch)}
//             className="p-2 hover:bg-slate-700 rounded-lg transition text-indigo-400"
//             title="Edit"
//           >
//             <Edit size={18} />
//           </button>
//           <button
//             onClick={() => {
//               if (window.confirm('Are you sure you want to delete this branch?')) {
//                 onDelete(branch._id);
//               }
//             }}
//             disabled={isDeleting}
//             className="p-2 hover:bg-slate-700 rounded-lg transition text-red-400 disabled:opacity-50"
//             title="Delete"
//           >
//             {isDeleting ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
//           </button>
//         </div>
//       </div>

//       {/* Details Grid */}
//       <div className="grid grid-cols-2 gap-4 mb-4">
//         <div className="space-y-2">
//           <div className="flex items-center gap-2 text-sm">
//             <MapPin size={16} className="text-slate-500" />
//             <span className="text-slate-300">{branch.location.address}, {branch.location.city}</span>
//           </div>
//           <div className="flex items-center gap-2 text-sm">
//             <Phone size={16} className="text-slate-500" />
//             <a href={`tel:${branch.contact.phone}`} className="text-indigo-400 hover:underline">
//               {branch.contact.phone}
//             </a>
//           </div>
//         </div>

//         <div className="space-y-2">
//           <div className="flex items-center gap-2 text-sm">
//             <Clock size={16} className="text-slate-500" />
//             <span className="text-slate-300">{getToday()}</span>
//           </div>
//           <div className="flex items-center gap-2 text-sm">
//             <Users size={16} className="text-slate-500" />
//             <span className="text-slate-300">Capacity: {branch.totalCapacity}</span>
//           </div>
//         </div>
//       </div>

//       {/* Email */}
//       {branch.contact.email && (
//         <div className="text-sm text-slate-400">
//           <a href={`mailto:${branch.contact.email}`} className="text-indigo-400 hover:underline">
//             {branch.contact.email}
//           </a>
//         </div>
//       )}
//     </div>
//   );
// };

// export const BranchesGrid: React.FC<{
//   branches: IBranch[];
//   isLoading: boolean;
//   onEdit: (branch: IBranch) => void;
//   onDelete: (id: string) => void;
//   isDeleting?: boolean;
// }> = ({ branches, isLoading, onEdit, onDelete, isDeleting }) => {
//   if (isLoading) {
//     return (
//       <div className="space-y-4">
//         {[1, 2, 3].map((i) => (
//           <div
//             key={i}
//             className="bg-slate-800 rounded-lg border border-slate-700 p-6 animate-pulse"
//           >
//             <div className="h-6 w-1/3 bg-slate-700 rounded mb-4" />
//             <div className="space-y-2">
//               <div className="h-4 w-full bg-slate-700 rounded" />
//               <div className="h-4 w-2/3 bg-slate-700 rounded" />
//             </div>
//           </div>
//         ))}
//       </div>
//     );
//   }

//   if (branches.length === 0) {
//     return (
//       <div className="bg-slate-800 rounded-lg border border-slate-700 p-12 text-center">
//         <p className="text-slate-400 text-lg">No branches found. Create your first branch!</p>
//       </div>
//     );
//   }

//   return (
//     <div className="grid gap-4">
//       {branches.map((branch) => (
//         <BranchCard
//           key={branch._id}
//           branch={branch}
//           onEdit={onEdit}
//           onDelete={onDelete}
//           isDeleting={isDeleting}
//         />
//       ))}
//     </div>
//   );
// };

// note:test code 
import React, { useEffect, useState } from 'react';
import { Edit, Trash2, Clock, MapPin, Phone, Users, Loader2, X, CalendarDays, TimerReset } from 'lucide-react';
import {
  IBranch,
  CreateBranchInput,
  UpdateBranchInput,
  IOperatingHours,
  ILocation,
  IContact,
  IReservationSettings,
} from '../types/branch';
import toast from 'react-hot-toast';

const DAYS = [
  { value: 0, label: 'Sunday' },
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
];

interface IRestaurant {
  _id: string;
  name: string;
}

interface AddBranchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateBranchInput | UpdateBranchInput) => Promise<void>;
  editingBranch?: IBranch | null;
  isLoading?: boolean;
  restaurants?: IRestaurant[];
  selectedRestaurantId?: string;
}

const getDefaultOperatingHours = (): IOperatingHours[] =>
  DAYS.map((day) => ({
    dayOfWeek: day.value,
    openTime: '11:00',
    closeTime: '23:00',
  }));

const getDefaultLocation = (): ILocation => ({
  latitude: 0,
  longitude: 0,
  address: '',
  city: '',
  zipCode: '',
});

const getDefaultContact = (): IContact => ({
  phone: '',
  email: '',
});

const getDefaultReservationSettings = (): IReservationSettings => ({
  enabled: true,
  slotInterval: 30,
  maxAdvanceDays: 30,
  reservationStartOffset: 0,
  reservationEndOffset: 60,
  minGuestsPerReservation: 1,
  maxGuestsPerReservation: 12,
});

export const AddBranchModal: React.FC<AddBranchModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editingBranch,
  isLoading = false,
  restaurants = [],
  selectedRestaurantId = '',
}) => {
  const [formData, setFormData] = useState<CreateBranchInput>(
    editingBranch
      ? {
          restaurantId: editingBranch.restaurantId,
          name: editingBranch.name,
          description: editingBranch.description || '',
          location: editingBranch.location,
          contact: editingBranch.contact,
          totalCapacity: editingBranch.totalCapacity,
          maxBookingDuration: editingBranch.maxBookingDuration,
          minBookingDuration: editingBranch.minBookingDuration,
          bufferTime: editingBranch.bufferTime,
          operatingHours: editingBranch.operatingHours,
          reservationSettings: editingBranch.reservationSettings || getDefaultReservationSettings(),
        }
      : {
          restaurantId: selectedRestaurantId,
          name: '',
          description: '',
          location: getDefaultLocation(),
          contact: getDefaultContact(),
          totalCapacity: 50,
          maxBookingDuration: 120,
          minBookingDuration: 60,
          bufferTime: 15,
          operatingHours: getDefaultOperatingHours(),
          reservationSettings: getDefaultReservationSettings(),
        }
  );

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isOpen) return;

    if (editingBranch) {
      setFormData({
        restaurantId: editingBranch.restaurantId,
        name: editingBranch.name,
        description: editingBranch.description || '',
        location: editingBranch.location,
        contact: editingBranch.contact,
        totalCapacity: editingBranch.totalCapacity,
        maxBookingDuration: editingBranch.maxBookingDuration,
        minBookingDuration: editingBranch.minBookingDuration,
        bufferTime: editingBranch.bufferTime,
        operatingHours: editingBranch.operatingHours,
        reservationSettings: editingBranch.reservationSettings || getDefaultReservationSettings(),
      });
    } else {
      setFormData({
        restaurantId: selectedRestaurantId,
        name: '',
        description: '',
        location: getDefaultLocation(),
        contact: getDefaultContact(),
        totalCapacity: 50,
        maxBookingDuration: 120,
        minBookingDuration: 60,
        bufferTime: 15,
        operatingHours: getDefaultOperatingHours(),
        reservationSettings: getDefaultReservationSettings(),
      });
    }
  }, [editingBranch, isOpen, selectedRestaurantId]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.restaurantId) newErrors.restaurantId = 'Restaurant is required';
    if (!formData.name.trim()) newErrors.name = 'Branch name is required';
    if (!formData.location.address.trim()) newErrors['location.address'] = 'Address is required';
    if (!formData.location.city.trim()) newErrors['location.city'] = 'City is required';
    if (!formData.location.latitude) newErrors['location.latitude'] = 'Latitude is required';
    if (!formData.location.longitude) newErrors['location.longitude'] = 'Longitude is required';
    if (!formData.contact.phone.trim()) newErrors['contact.phone'] = 'Phone is required';
    if (formData.totalCapacity < 1) newErrors.totalCapacity = 'Capacity must be at least 1';

    if (formData.reservationSettings) {
      if (formData.reservationSettings.slotInterval < 15) {
        newErrors['reservationSettings.slotInterval'] = 'Slot interval must be at least 15 minutes';
      }
      if (formData.reservationSettings.maxAdvanceDays < 1) {
        newErrors['reservationSettings.maxAdvanceDays'] = 'Max advance days must be at least 1';
      }
      if (formData.reservationSettings.maxGuestsPerReservation < formData.reservationSettings.minGuestsPerReservation) {
        newErrors['reservationSettings.maxGuestsPerReservation'] = 'Max guests must be greater than min guests';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      await onSubmit(formData);
      handleClose();
    } catch (error: any) {
      if (error.response?.data?.error?.errors) {
        const apiErrors: Record<string, string> = {};
        const errorObj = error.response.data.error.errors;

        Object.entries(errorObj).forEach(([path, errorItem]: [string, any]) => {
          const fieldPath = path.replace(/\.\d+$/, '');
          apiErrors[fieldPath] = errorItem.message || 'Validation error';
        });

        setErrors(apiErrors);
        toast.error('Please fix the errors below', { duration: 3000 });
      } else {
        const message = error.response?.data?.message || 'Failed to save branch';
        toast.error(message);
      }
    }
  };

  const handleClose = () => {
    setFormData({
      restaurantId: selectedRestaurantId,
      name: '',
      description: '',
      location: getDefaultLocation(),
      contact: getDefaultContact(),
      totalCapacity: 50,
      maxBookingDuration: 120,
      minBookingDuration: 60,
      bufferTime: 15,
      operatingHours: getDefaultOperatingHours(),
      reservationSettings: getDefaultReservationSettings(),
    });
    setErrors({});
    onClose();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;

    if (name.startsWith('location.')) {
      const field = name.split('.')[1];
      setFormData((prev) => ({
        ...prev,
        location: {
          ...prev.location,
          [field]: field === 'latitude' || field === 'longitude' ? parseFloat(value) || 0 : value,
        },
      }));
    } else if (name.startsWith('contact.')) {
      const field = name.split('.')[1];
      setFormData((prev) => ({
        ...prev,
        contact: {
          ...prev.contact,
          [field]: value,
        },
      }));
    } else if (name.startsWith('reservationSettings.')) {
      const field = name.split('.')[1] as keyof IReservationSettings;
      setFormData((prev) => ({
        ...prev,
        reservationSettings: {
          ...(prev.reservationSettings || getDefaultReservationSettings()),
          [field]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : parseInt(value) || 0,
        },
      }));
    } else if (name === 'totalCapacity' || name === 'maxBookingDuration' || name === 'minBookingDuration' || name === 'bufferTime') {
      setFormData((prev) => ({
        ...prev,
        [name]: parseInt(value) || 0,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleOperatingHourChange = (dayOfWeek: number, field: 'openTime' | 'closeTime', value: string) => {
    setFormData((prev) => ({
      ...prev,
      operatingHours: prev.operatingHours.map((hour) =>
        hour.dayOfWeek === dayOfWeek ? { ...hour, [field]: value } : hour
      ),
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 rounded-lg border border-slate-700 max-w-3xl w-full max-h-[95vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-slate-700 sticky top-0 bg-slate-900">
          <h2 className="text-xl font-semibold text-white">
            {editingBranch ? 'Edit Branch' : 'Add New Branch'}
          </h2>
          <button
            onClick={handleClose}
            disabled={isLoading}
            className="p-1 hover:bg-slate-800 rounded-lg transition"
          >
            <X size={20} className="text-slate-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-300">Restaurant & Branch Information</h3>

            <div>
              <label className="block text-sm text-slate-300 mb-1">Restaurant *</label>
              <select
                name="restaurantId"
                value={formData.restaurantId}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 bg-slate-800 border rounded-lg text-white focus:outline-none focus:ring-2 ${
                  errors.restaurantId ? 'border-red-500 focus:ring-red-500' : 'border-slate-700 focus:ring-indigo-500'
                }`}
                disabled={isLoading || editingBranch}
              >
                <option value="">Select a restaurant</option>
                {restaurants.map((restaurant) => (
                  <option key={restaurant._id} value={restaurant._id}>
                    {restaurant.name}
                  </option>
                ))}
              </select>
              {errors.restaurantId && <p className="text-red-500 text-xs mt-1">{errors.restaurantId}</p>}
            </div>

            <div>
              <label className="block text-sm text-slate-300 mb-1">Branch Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g., Downtown Branch"
                className={`w-full px-3 py-2 bg-slate-800 border rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 ${
                  errors.name ? 'border-red-500 focus:ring-red-500' : 'border-slate-700 focus:ring-indigo-500'
                }`}
                disabled={isLoading}
              />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm text-slate-300 mb-1">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Branch description..."
                rows={2}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-700">
            <h3 className="text-sm font-semibold text-slate-300">Location Details</h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-slate-300 mb-1">Address *</label>
                <input
                  type="text"
                  name="location.address"
                  value={formData.location.address}
                  onChange={handleInputChange}
                  placeholder="e.g., 123 Main Street"
                  className={`w-full px-3 py-2 bg-slate-800 border rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 ${
                    errors['location.address'] ? 'border-red-500 focus:ring-red-500' : 'border-slate-700 focus:ring-indigo-500'
                  }`}
                  disabled={isLoading}
                />
                {errors['location.address'] && <p className="text-red-500 text-xs mt-1">{errors['location.address']}</p>}
              </div>

              <div>
                <label className="block text-sm text-slate-300 mb-1">City *</label>
                <input
                  type="text"
                  name="location.city"
                  value={formData.location.city}
                  onChange={handleInputChange}
                  placeholder="e.g., Riyadh"
                  className={`w-full px-3 py-2 bg-slate-800 border rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 ${
                    errors['location.city'] ? 'border-red-500 focus:ring-red-500' : 'border-slate-700 focus:ring-indigo-500'
                  }`}
                  disabled={isLoading}
                />
                {errors['location.city'] && <p className="text-red-500 text-xs mt-1">{errors['location.city']}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-slate-300 mb-1">Latitude *</label>
                <input
                  type="number"
                  name="location.latitude"
                  value={formData.location.latitude}
                  onChange={handleInputChange}
                  placeholder="e.g., 24.7136"
                  step="0.0001"
                  className={`w-full px-3 py-2 bg-slate-800 border rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 ${
                    errors['location.latitude'] ? 'border-red-500 focus:ring-red-500' : 'border-slate-700 focus:ring-indigo-500'
                  }`}
                  disabled={isLoading}
                />
                {errors['location.latitude'] && <p className="text-red-500 text-xs mt-1">{errors['location.latitude']}</p>}
              </div>

              <div>
                <label className="block text-sm text-slate-300 mb-1">Longitude *</label>
                <input
                  type="number"
                  name="location.longitude"
                  value={formData.location.longitude}
                  onChange={handleInputChange}
                  placeholder="e.g., 46.6753"
                  step="0.0001"
                  className={`w-full px-3 py-2 bg-slate-800 border rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 ${
                    errors['location.longitude'] ? 'border-red-500 focus:ring-red-500' : 'border-slate-700 focus:ring-indigo-500'
                  }`}
                  disabled={isLoading}
                />
                {errors['location.longitude'] && <p className="text-red-500 text-xs mt-1">{errors['location.longitude']}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm text-slate-300 mb-1">Zip Code</label>
              <input
                type="text"
                name="location.zipCode"
                value={formData.location.zipCode || ''}
                onChange={handleInputChange}
                placeholder="e.g., 12345"
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-700">
            <h3 className="text-sm font-semibold text-slate-300">Contact Information</h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-slate-300 mb-1">Phone *</label>
                <input
                  type="tel"
                  name="contact.phone"
                  value={formData.contact.phone}
                  onChange={handleInputChange}
                  placeholder="+966 50 123 4567"
                  className={`w-full px-3 py-2 bg-slate-800 border rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 ${
                    errors['contact.phone'] ? 'border-red-500 focus:ring-red-500' : 'border-slate-700 focus:ring-indigo-500'
                  }`}
                  disabled={isLoading}
                />
                {errors['contact.phone'] && <p className="text-red-500 text-xs mt-1">{errors['contact.phone']}</p>}
                {!errors['contact.phone'] && <p className="text-slate-500 text-xs mt-1">Include +, spaces, hyphens (10-15 digits)</p>}
              </div>

              <div>
                <label className="block text-sm text-slate-300 mb-1">Email</label>
                <input
                  type="email"
                  name="contact.email"
                  value={formData.contact.email || ''}
                  onChange={handleInputChange}
                  placeholder="branch@restaurant.com"
                  className={`w-full px-3 py-2 bg-slate-800 border rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 ${
                    errors['contact.email'] ? 'border-red-500 focus:ring-red-500' : 'border-slate-700 focus:ring-indigo-500'
                  }`}
                  disabled={isLoading}
                />
                {errors['contact.email'] && <p className="text-red-500 text-xs mt-1">{errors['contact.email']}</p>}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-700">
            <label className="block text-sm text-slate-300 mb-1">Total Seating Capacity *</label>
            <input
              type="number"
              name="totalCapacity"
              value={formData.totalCapacity}
              onChange={handleInputChange}
              min="1"
              max="500"
              className={`w-full px-3 py-2 bg-slate-800 border rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 ${
                errors.totalCapacity ? 'border-red-500 focus:ring-red-500' : 'border-slate-700 focus:ring-indigo-500'
              }`}
              disabled={isLoading}
            />
            {errors.totalCapacity && <p className="text-red-500 text-xs mt-1">{errors.totalCapacity}</p>}
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-700">
            <h3 className="text-sm font-semibold text-slate-300">Operating Hours</h3>
            <div className="space-y-3">
              {formData.operatingHours.map((hour) => {
                const dayLabel = DAYS.find((d) => d.value === hour.dayOfWeek)?.label || 'Day';
                return (
                  <div key={hour.dayOfWeek} className="flex items-center gap-3">
                    <label className="w-24 text-sm text-slate-300 font-medium">{dayLabel}</label>
                    <div className="flex gap-2 items-center flex-1">
                      <input
                        type="time"
                        value={hour.openTime}
                        onChange={(e) => handleOperatingHourChange(hour.dayOfWeek, 'openTime', e.target.value)}
                        className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        disabled={isLoading}
                      />
                      <span className="text-slate-500">to</span>
                      <input
                        type="time"
                        value={hour.closeTime}
                        onChange={(e) => handleOperatingHourChange(hour.dayOfWeek, 'closeTime', e.target.value)}
                        className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-700">
            <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <CalendarDays size={16} /> Reservation Settings
            </h3>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                name="reservationSettings.enabled"
                checked={formData.reservationSettings?.enabled ?? true}
                onChange={handleInputChange}
                className="w-4 h-4"
                disabled={isLoading}
              />
              <label className="text-sm text-slate-300">Enable reservations for this branch</label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-slate-300 mb-1">Slot Interval (minutes)</label>
                <input
                  type="number"
                  name="reservationSettings.slotInterval"
                  value={formData.reservationSettings?.slotInterval ?? 30}
                  onChange={handleInputChange}
                  min="15"
                  max="120"
                  className={`w-full px-3 py-2 bg-slate-800 border rounded-lg text-white focus:outline-none focus:ring-2 ${
                    errors['reservationSettings.slotInterval'] ? 'border-red-500 focus:ring-red-500' : 'border-slate-700 focus:ring-indigo-500'
                  }`}
                  disabled={isLoading}
                />
                {errors['reservationSettings.slotInterval'] && <p className="text-red-500 text-xs mt-1">{errors['reservationSettings.slotInterval']}</p>}
              </div>

              <div>
                <label className="block text-sm text-slate-300 mb-1">Max Advance Days</label>
                <input
                  type="number"
                  name="reservationSettings.maxAdvanceDays"
                  value={formData.reservationSettings?.maxAdvanceDays ?? 30}
                  onChange={handleInputChange}
                  min="1"
                  max="365"
                  className={`w-full px-3 py-2 bg-slate-800 border rounded-lg text-white focus:outline-none focus:ring-2 ${
                    errors['reservationSettings.maxAdvanceDays'] ? 'border-red-500 focus:ring-red-500' : 'border-slate-700 focus:ring-indigo-500'
                  }`}
                  disabled={isLoading}
                />
                {errors['reservationSettings.maxAdvanceDays'] && <p className="text-red-500 text-xs mt-1">{errors['reservationSettings.maxAdvanceDays']}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-slate-300 mb-1">Reservation Start Offset (minutes after opening)</label>
                <input
                  type="number"
                  name="reservationSettings.reservationStartOffset"
                  value={formData.reservationSettings?.reservationStartOffset ?? 0}
                  onChange={handleInputChange}
                  min="0"
                  max="480"
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  disabled={isLoading}
                />
              </div>

              <div>
                <label className="block text-sm text-slate-300 mb-1">Reservation End Offset (minutes before closing)</label>
                <input
                  type="number"
                  name="reservationSettings.reservationEndOffset"
                  value={formData.reservationSettings?.reservationEndOffset ?? 60}
                  onChange={handleInputChange}
                  min="0"
                  max="480"
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-slate-300 mb-1">Min Guests per Reservation</label>
                <input
                  type="number"
                  name="reservationSettings.minGuestsPerReservation"
                  value={formData.reservationSettings?.minGuestsPerReservation ?? 1}
                  onChange={handleInputChange}
                  min="1"
                  max="100"
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  disabled={isLoading}
                />
              </div>

              <div>
                <label className="block text-sm text-slate-300 mb-1">Max Guests per Reservation</label>
                <input
                  type="number"
                  name="reservationSettings.maxGuestsPerReservation"
                  value={formData.reservationSettings?.maxGuestsPerReservation ?? 12}
                  onChange={handleInputChange}
                  min="1"
                  max="100"
                  className={`w-full px-3 py-2 bg-slate-800 border rounded-lg text-white focus:outline-none focus:ring-2 ${
                    errors['reservationSettings.maxGuestsPerReservation'] ? 'border-red-500 focus:ring-red-500' : 'border-slate-700 focus:ring-indigo-500'
                  }`}
                  disabled={isLoading}
                />
                {errors['reservationSettings.maxGuestsPerReservation'] && <p className="text-red-500 text-xs mt-1">{errors['reservationSettings.maxGuestsPerReservation']}</p>}
              </div>
            </div>

            <p className="text-xs text-slate-400">
              Reservations are generated from branch hours + these settings. This lets the restaurant stay open longer than the booking window if needed.
            </p>
          </div>

          <div className="flex gap-3 pt-6 border-t border-slate-700">
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isLoading && <Loader2 size={16} className="animate-spin" />}
              {editingBranch ? 'Update Branch' : 'Create Branch'}
            </button>
            <button
              type="button"
              onClick={handleClose}
              disabled={isLoading}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const BranchCard: React.FC<{
  branch: IBranch;
  onEdit: (branch: IBranch) => void;
  onDelete: (id: string) => void;
  isDeleting?: boolean;
}> = ({ branch, onEdit, onDelete, isDeleting }) => {
  const getToday = () => {
    const today = new Date().getDay();
    const hour = branch.operatingHours.find((h) => h.dayOfWeek === today);
    return hour ? `${hour.openTime} - ${hour.closeTime}` : 'Closed';
  };

  const reservation = branch.reservationSettings;

  return (
    <div className="bg-slate-800 rounded-lg border border-slate-700 p-6 hover:border-slate-600 transition">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-white">{branch.name}</h3>
          {/* <p className="text-sm text-slate-400 mt-1">ID: {branch._id}</p> */}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onEdit(branch)}
            className="p-2 hover:bg-slate-700 rounded-lg transition text-indigo-400"
            title="Edit"
          >
            <Edit size={18} />
          </button>
          <button
            onClick={() => {
              if (window.confirm('Are you sure you want to delete this branch?')) {
                onDelete(branch._id);
              }
            }}
            disabled={isDeleting}
            className="p-2 hover:bg-slate-700 rounded-lg transition text-red-400 disabled:opacity-50"
            title="Delete"
          >
            {isDeleting ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <MapPin size={16} className="text-slate-500" />
            <span className="text-slate-300">{branch.location.address}, {branch.location.city}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Phone size={16} className="text-slate-500" />
            <a href={`tel:${branch.contact.phone}`} className="text-indigo-400 hover:underline">
              {branch.contact.phone}
            </a>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <Clock size={16} className="text-slate-500" />
            <span className="text-slate-300">{getToday()}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Users size={16} className="text-slate-500" />
            <span className="text-slate-300">Capacity: {branch.totalCapacity}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-3 text-sm text-slate-300">
        <div className="bg-slate-900/60 rounded-lg p-3">
          <p className="text-slate-500 text-xs uppercase tracking-widest">Reservation</p>
          <p className="mt-1 font-medium">{reservation?.enabled ? 'Enabled' : 'Disabled'}</p>
        </div>
        <div className="bg-slate-900/60 rounded-lg p-3">
          <p className="text-slate-500 text-xs uppercase tracking-widest">Slot Interval</p>
          <p className="mt-1 font-medium">{reservation?.slotInterval ?? 30} mins</p>
        </div>
      </div>

      {branch.contact.email && (
        <div className="text-sm text-slate-400">
          <a href={`mailto:${branch.contact.email}`} className="text-indigo-400 hover:underline">
            {branch.contact.email}
          </a>
        </div>
      )}
    </div>
  );
};

export const BranchesGrid: React.FC<{
  branches: IBranch[];
  isLoading: boolean;
  onEdit: (branch: IBranch) => void;
  onDelete: (id: string) => void;
  isDeleting?: boolean;
}> = ({ branches, isLoading, onEdit, onDelete, isDeleting }) => {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-slate-800 rounded-lg border border-slate-700 p-6 animate-pulse">
            <div className="h-6 w-1/3 bg-slate-700 rounded mb-4" />
            <div className="space-y-2">
              <div className="h-4 w-full bg-slate-700 rounded" />
              <div className="h-4 w-2/3 bg-slate-700 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (branches.length === 0) {
    return (
      <div className="bg-slate-800 rounded-lg border border-slate-700 p-12 text-center">
        <p className="text-slate-400 text-lg">No branches found. Create your first branch!</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {branches.map((branch) => (
        <BranchCard
          key={branch._id}
          branch={branch}
          onEdit={onEdit}
          onDelete={onDelete}
          isDeleting={isDeleting}
        />
      ))}
    </div>
  );
};
