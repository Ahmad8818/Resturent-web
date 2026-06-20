// import React, { useMemo, useState } from 'react';
// import {
//   UserPlus,
//   Settings,
//   Shield,
//   MapPin,
//   Mail,
//   Trash2,
//   Search,
//   Loader2,
//   X,
//   Check,
//   Edit,
//   FileText,
//   BadgeCheck,
//   Plus,
// } from 'lucide-react';
// import { GlassCard } from '../components/ui/Cards';
// import {
//   useStaffList,
//   useCreateStaff,
//   useUpdateStaff,
//   useDeleteStaff,
//   useAddStaffDocument,
//   useVerifyStaffDocument,
// } from '../hooks/staff';
// import { useBranchesQuery } from '../hooks/branch';
// import { useBranch } from '../context/BranchContext';
// import { useAuth } from '../context/AuthContext';
// import {
//   StaffMember,
//   CreateStaffInput,
//   UpdateStaffInput,
//   StaffRole,
//   AddDocumentInput,
//   VerifyDocumentInput,
// } from '../services/staffService';

// const ALL_ROLES = [
//   'manager',
//   'waiter',
//   'chef',
//   'kitchen',
//   'delivery',
//   'cashier',
//   'cleaner',
//   'security',
//   'other',
// ] as const;

// const CREATE_ROLES = [
//   'waiter',
//   'chef',
//   'kitchen',
//   'delivery',
//   'cashier',
//   'cleaner',
//   'security',
//   'other',
// ] as const;

// type CreateMode = 'manager' | 'staff';

// function staffRoleLabel(value: string) {
//   switch (value) {
//     case 'waiter':
//       return 'Waiter';
//     case 'chef':
//       return 'Chef';
//     case 'kitchen':
//       return 'Kitchen';
//     case 'delivery':
//       return 'Delivery';
//     case 'cashier':
//       return 'Cashier';
//     case 'cleaner':
//       return 'Cleaner';
//     case 'security':
//       return 'Security';
//     case 'manager':
//       return 'Manager';
//     default:
//       return 'Other';
//   }
// }

// function toStringValue(value: FormDataEntryValue | null) {
//   return String(value || '').trim();
// }

// function getBranchName(branches: any[], branchId: string | undefined) {
//   if (!branchId) return 'your branch';
//   return branches.find((b: any) => b._id === branchId)?.name || 'your branch';
// }

// function normalizeRole(member: StaffMember) {
//   const user = typeof member.userId === 'object' ? member.userId : undefined;
//   return member.role || user?.role || member.staffType || 'other';
// }

// function isDeliveryRole(role?: string) {
//   return role === 'delivery';
// }

// function isManagerRole(role?: string) {
//   return role === 'manager';
// }

// function safeDate(value?: string) {
//   return value ? value.slice(0, 10) : '';
// }

// export const StaffManagementView = () => {
//   const { user: currentUser } = useAuth();
//   const { selectedBranchId } = useBranch();
//   const { data: branches = [] } = useBranchesQuery();

//   const effectiveBranchId =
//     selectedBranchId && selectedBranchId !== 'all'
//       ? selectedBranchId
//       : currentUser?.branchId
//         ? String(currentUser.branchId)
//         : '';

//   const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
//   const [createMode, setCreateMode] = useState<CreateMode>('staff');
//   const [createRole, setCreateRole] = useState<StaffRole>('waiter');

//   const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
//   const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);

//   const [searchTerm, setSearchTerm] = useState('');
//   const [statusFilter, setStatusFilter] = useState('');
//   const [roleFilter, setRoleFilter] = useState('');

//   const [docType, setDocType] = useState('cnic');
//   const [docLabel, setDocLabel] = useState('');
//   const [docNumber, setDocNumber] = useState('');
//   const [docNotes, setDocNotes] = useState('');

//   const canCreateStaff = currentUser?.role === 'manager' || currentUser?.role === 'admin';
//   const branchName = getBranchName(branches, effectiveBranchId);
//   const hasBranchSelected = !!effectiveBranchId;

//   const { data: staffData, isLoading } = useStaffList({
//     search: searchTerm || undefined,
//     status: statusFilter || undefined,
//     role: roleFilter || undefined,
//   });

//   const createStaff = useCreateStaff();
//   const updateStaff = useUpdateStaff();
//   const deleteStaff = useDeleteStaff();
//   const addDocument = useAddStaffDocument();
//   const verifyDocument = useVerifyStaffDocument();

//   const visibleStaff = useMemo(() => {
//     const list = staffData?.staff || [];

//     if (currentUser?.role === 'manager') {
//       return list.filter((m) => normalizeRole(m) !== 'manager');
//     }

//     return list;
//   }, [staffData, currentUser?.role]);

//   const openCreateForm = (mode: CreateMode) => {
//     if (!hasBranchSelected) return;
//     setCreateMode(mode);
//     setCreateRole(mode === 'manager' ? 'manager' : 'waiter');
//     setIsCreateModalOpen(true);
//   };

//   const closeCreateForm = () => setIsCreateModalOpen(false);

//   const openProfileSetup = (member: StaffMember) => {
//     setSelectedStaff(member);
//     setIsProfileModalOpen(true);
//     setDocType('cnic');
//     setDocLabel('');
//     setDocNumber('');
//     setDocNotes('');
//   };

//   const closeProfileSetup = () => {
//     setIsProfileModalOpen(false);
//     setSelectedStaff(null);
//   };

//   const handleCreateStaff = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     if (!hasBranchSelected) return;

//     const formData = new FormData(e.currentTarget);

//     const name = toStringValue(formData.get('name'));
//     const email = toStringValue(formData.get('email'));
//     const password = toStringValue(formData.get('password'));
//     const phone = toStringValue(formData.get('phone')) || undefined;

//     const payload: CreateStaffInput = {
//       name,
//       email,
//       password,
//       phone,
//       role:
//         createMode === 'manager'
//           ? 'manager'
//           : ((toStringValue(formData.get('role')) || createRole) as StaffRole),
//       branchId:
//         currentUser?.role === 'admin'
//           ? toStringValue(formData.get('branchId'))
//           : effectiveBranchId,
//       managerScope:
//         currentUser?.role === 'admin'
//           ? (toStringValue(formData.get('managerScope')) === 'restaurant'
//               ? 'restaurant'
//               : 'branch')
//           : 'branch',
//     };

//     if (!payload.name || !payload.email || !payload.password || !payload.branchId) return;

//     const result = await createStaff.mutateAsync(payload);
//     setIsCreateModalOpen(false);
//     e.currentTarget.reset();

//     if (result?.temporaryPassword) {
//       window.alert(`Created successfully. Temporary password: ${result.temporaryPassword}`);
//     }
//   };

//   const handleSetupProfile = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     if (!selectedStaff) return;

//     const formData = new FormData(e.currentTarget);

//     const payload: UpdateStaffInput = {
//       name: toStringValue(formData.get('name')) || undefined,
//       email: toStringValue(formData.get('email')) || undefined,
//       phone: toStringValue(formData.get('phone')) || undefined,

//       role: (toStringValue(formData.get('role')) ||
//         normalizeRole(selectedStaff)) as StaffRole,

//       employmentType: (toStringValue(formData.get('employmentType')) || undefined) as any,
//       joiningDate: toStringValue(formData.get('joiningDate')) || undefined,
//       dateOfBirth: toStringValue(formData.get('dateOfBirth')) || undefined,
//       status: (toStringValue(formData.get('status')) || undefined) as any,
//       salary: formData.get('salary') ? Number(formData.get('salary')) : undefined,
//       address: toStringValue(formData.get('address')) || undefined,
//       city: toStringValue(formData.get('city')) || undefined,
//       cnic: toStringValue(formData.get('cnic')) || undefined,
//       gender: (toStringValue(formData.get('gender')) || undefined) as any,
//       vehicleType: toStringValue(formData.get('vehicleType')) || undefined,
//       vehicleNumber: toStringValue(formData.get('vehicleNumber')) || undefined,
//       vehicleRegistration: toStringValue(formData.get('vehicleRegistration')) || undefined,
//       notes: toStringValue(formData.get('notes')) || undefined,
//       emergencyContact: (() => {
//         const name = toStringValue(formData.get('emergencyContact[name]'));
//         const relationship = toStringValue(formData.get('emergencyContact[relationship]'));
//         const phone = toStringValue(formData.get('emergencyContact[phone]'));
//         if (!name && !relationship && !phone) return undefined;
//         return { name, relationship, phone };
//       })(),
//     };

//     await updateStaff.mutateAsync({ id: selectedStaff._id, input: payload });
//     closeProfileSetup();
//   };

//   const handleAddDocument = async () => {
//     if (!selectedStaff) return;

//     await addDocument.mutateAsync({
//       staffId: selectedStaff._id,
//       input: {
//         type: docType,
//         label: docLabel || undefined,
//         number: docNumber || undefined,
//         notes: docNotes || undefined,
//       } as AddDocumentInput,
//     });

//     setDocType('cnic');
//     setDocLabel('');
//     setDocNumber('');
//     setDocNotes('');
//   };

//   const handleVerifyDoc = async (docId: string, isVerified: boolean) => {
//     if (!selectedStaff) return;

//     const input: VerifyDocumentInput = {
//       isVerified,
//       notes: isVerified ? 'Verified from setup profile' : 'Marked as unverified',
//     };

//     await verifyDocument.mutateAsync({
//       staffId: selectedStaff._id,
//       docId,
//       input,
//     });
//   };

//   const handleDelete = async (id: string) => {
//     const confirmed = window.confirm('Are you sure you want to remove this staff member?');
//     if (!confirmed) return;
//     await deleteStaff.mutateAsync(id);
//   };

//   return (
//     <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//         <div>
//           <h1 className="text-3xl font-black text-white tracking-tight">
//             {currentUser?.role === 'admin' ? 'Manager Management' : 'Staff Management'}
//           </h1>
//           <p className="text-gray-400 font-medium mt-1">
//             {currentUser?.role === 'admin'
//               ? 'Admin creates managers only and can view staff of the selected branch.'
//               : `Manage staff for ${branchName}.`}
//           </p>
//         </div>

//         <div className="flex gap-3">
//           {currentUser?.role === 'admin' ? (
//             <button
//               onClick={() => openCreateForm('manager')}
//               disabled={!hasBranchSelected}
//               className="flex items-center px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl shadow-xl shadow-indigo-500/20 transition-all font-black text-sm uppercase tracking-widest"
//             >
//               <UserPlus className="w-5 h-5 mr-2" />
//               Add Manager
//             </button>
//           ) : (
//             <button
//               onClick={() => openCreateForm('staff')}
//               disabled={!canCreateStaff || !hasBranchSelected}
//               className="flex items-center px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl shadow-xl shadow-indigo-500/20 transition-all font-black text-sm uppercase tracking-widest"
//             >
//               <UserPlus className="w-5 h-5 mr-2" />
//               Add Staff
//             </button>
//           )}
//         </div>
//       </div>

//       {!hasBranchSelected && (
//         <GlassCard className="p-4 border border-amber-400/20 bg-amber-400/10 text-amber-200">
//           Select a branch first to view or create staff.
//         </GlassCard>
//       )}

//       <GlassCard className="p-4 flex flex-col md:flex-row gap-4">
//         <div className="flex-1 relative">
//           <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
//           <input
//             type="text"
//             placeholder="Search by name, email, employee code..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500/50 transition-all"
//           />
//         </div>

//         <select
//           value={roleFilter}
//           onChange={(e) => setRoleFilter(e.target.value)}
//           className="px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
//         >
//           <option value="">All Roles</option>
//           {ALL_ROLES.map((role) => (
//             <option key={role} value={role}>
//               {staffRoleLabel(role)}
//             </option>
//           ))}
//         </select>

//         <select
//           value={statusFilter}
//           onChange={(e) => setStatusFilter(e.target.value)}
//           className="px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
//         >
//           <option value="">All Status</option>
//           <option value="active">Active</option>
//           <option value="on_leave">On Leave</option>
//           <option value="suspended">Suspended</option>
//           <option value="terminated">Terminated</option>
//           <option value="resigned">Resigned</option>
//         </select>
//       </GlassCard>

//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//         {isLoading ? (
//           [...Array(6)].map((_, i) => (
//             <div key={i} className="h-64 rounded-3xl bg-white/5 animate-pulse" />
//           ))
//         ) : visibleStaff.length ? (
//           visibleStaff.map((member) => (
//             <StaffCard
//               key={member._id}
//               member={member}
//               onDelete={() => handleDelete(member._id)}
//               onEdit={() => openProfileSetup(member)}
//               onSetupProfile={() => openProfileSetup(member)}
//               branchName={branchName}
//               isAdminView={currentUser?.role === 'admin'}
//             />
//           ))
//         ) : (
//           <div className="col-span-full rounded-3xl border border-white/10 bg-white/5 p-8 text-center text-gray-400">
//             No staff found.
//           </div>
//         )}
//       </div>

//       {isCreateModalOpen && (
//         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
//           <div
//             className="absolute inset-0 bg-black/80 backdrop-blur-sm"
//             onClick={closeCreateForm}
//           />
//           <GlassCard className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
//             <div className="sticky top-0 z-10 flex justify-between items-center mb-8 bg-gradient-to-r from-gray-900/95 via-gray-900/95 to-gray-900/95 -mx-8 px-8 py-4">
//               <h2 className="text-2xl font-black text-white">
//                 Create {createMode === 'manager' ? 'Manager' : 'Staff'}
//               </h2>
//               <button
//                 onClick={closeCreateForm}
//                 className="p-2 text-gray-500 hover:text-white transition-colors"
//               >
//                 <X className="w-6 h-6" />
//               </button>
//             </div>

//             <form onSubmit={handleCreateStaff} className="space-y-6">
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                 <Field label="Full Name" name="name" placeholder="e.g. John Doe" required />
//                 <Field
//                   label="Email Address"
//                   name="email"
//                   type="email"
//                   placeholder="john@example.com"
//                   required
//                 />
//                 <Field
//                   label="Password"
//                   name="password"
//                   type="password"
//                   placeholder="Temporary password"
//                   required
//                 />
//                 <Field label="Phone Number" name="phone" type="tel" placeholder="+92 300 1234567" />
//               </div>

//               {createMode === 'staff' && (
//                 <div className="space-y-3">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">
//                     Role
//                   </label>
//                   <select
//                     name="role"
//                     value={createRole}
//                     onChange={(e) => setCreateRole(e.target.value as StaffRole)}
//                     className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
//                   >
//                     {CREATE_ROLES.map((role) => (
//                       <option key={role} value={role}>
//                         {staffRoleLabel(role)}
//                       </option>
//                     ))}
//                   </select>
//                 </div>
//               )}

//               {currentUser?.role === 'admin' && (
//                 <div className="space-y-3 p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
//                   <label className="text-xs font-bold text-blue-300 uppercase tracking-widest px-1">
//                     Manager Scope
//                   </label>
//                   <div className="space-y-2">
//                     <label className="flex items-center gap-3 cursor-pointer">
//                       <input
//                         type="radio"
//                         name="managerScope"
//                         value="restaurant"
//                         defaultChecked
//                         className="w-4 h-4 accent-blue-500"
//                       />
//                       <span className="text-sm text-gray-300">
//                         <span className="font-bold text-white">Restaurant Manager</span>
//                         <span className="block text-xs text-gray-400 mt-0.5">
//                           Access all branches in the restaurant
//                         </span>
//                       </span>
//                     </label>
//                     <label className="flex items-center gap-3 cursor-pointer">
//                       <input
//                         type="radio"
//                         name="managerScope"
//                         value="branch"
//                         className="w-4 h-4 accent-blue-500"
//                       />
//                       <span className="text-sm text-gray-300">
//                         <span className="font-bold text-white">Branch Manager</span>
//                         <span className="block text-xs text-gray-400 mt-0.5">
//                           Access only their assigned branch
//                         </span>
//                       </span>
//                     </label>
//                   </div>
//                 </div>
//               )}

//               <div className="space-y-2">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">
//                   Assigned Branch
//                 </label>
//                 {currentUser?.role === 'admin' ? (
//                   <select
//                     name="branchId"
//                     required
//                     className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
//                   >
//                     <option value="">Select a branch</option>
//                     {branches.map((b: any) => (
//                       <option key={b._id} value={b._id}>
//                         {b.name}
//                       </option>
//                     ))}
//                   </select>
//                 ) : (
//                   <div className="w-full px-4 py-3 bg-indigo-500/10 border border-indigo-500/30 rounded-xl text-indigo-300 font-bold flex items-center gap-2">
//                     <Check className="w-4 h-4" />
//                     Locked to: {branchName}
//                     <input type="hidden" name="branchId" value={effectiveBranchId} />
//                   </div>
//                 )}
//               </div>

//               <button
//                 type="submit"
//                 disabled={createStaff.isPending}
//                 className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-black text-lg shadow-xl shadow-indigo-500/20 mt-4 flex items-center justify-center gap-2"
//               >
//                 {createStaff.isPending ? (
//                   <Loader2 className="w-6 h-6 animate-spin" />
//                 ) : (
//                   `CREATE ${createMode === 'manager' ? 'MANAGER' : 'STAFF'}`
//                 )}
//               </button>
//             </form>
//           </GlassCard>
//         </div>
//       )}

//       {isProfileModalOpen && selectedStaff && (
//         <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
//           <div
//             className="absolute inset-0 bg-black/80 backdrop-blur-sm"
//             onClick={closeProfileSetup}
//           />
//           <GlassCard className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
//             <div className="sticky top-0 z-10 flex justify-between items-center mb-8 bg-gradient-to-r from-gray-900/95 via-gray-900/95 to-gray-900/95 -mx-8 px-8 py-4">
//               <div>
//                 <h2 className="text-2xl font-black text-white">Setup Profile</h2>
//                 <p className="text-gray-400 text-sm mt-1">
//                   {selectedStaff.name || 'Staff'} • {staffRoleLabel(normalizeRole(selectedStaff))}
//                 </p>
//               </div>
//               <button
//                 onClick={closeProfileSetup}
//                 className="p-2 text-gray-500 hover:text-white transition-colors"
//               >
//                 <X className="w-6 h-6" />
//               </button>
//             </div>

//             <form onSubmit={handleSetupProfile} className="space-y-8">
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                 <Field label="Full Name" name="name" defaultValue={selectedStaff.name} required />
//                 <Field
//                   label="Email Address"
//                   name="email"
//                   type="email"
//                   defaultValue={selectedStaff.email}
//                   required
//                 />
//                 <Field label="Phone Number" name="phone" defaultValue={selectedStaff.phone} />

//                 <div className="space-y-2">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">
//                     Role
//                   </label>
//                   <select
//                     name="role"
//                     defaultValue={normalizeRole(selectedStaff)}
//                     className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
//                   >
//                     {ALL_ROLES.map((role) => (
//                       <option key={role} value={role}>
//                         {staffRoleLabel(role)}
//                       </option>
//                     ))}
//                   </select>
//                 </div>

//                 <div className="space-y-2">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">
//                     Employment Type
//                   </label>
//                   <select
//                     name="employmentType"
//                     defaultValue={selectedStaff.employmentType || 'full_time'}
//                     className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
//                   >
//                     <option value="full_time">Full Time</option>
//                     <option value="part_time">Part Time</option>
//                     <option value="contract">Contract</option>
//                     <option value="probation">Probation</option>
//                   </select>
//                 </div>

//                 <Field
//                   label="Joining Date"
//                   name="joiningDate"
//                   type="date"
//                   defaultValue={safeDate(selectedStaff.joiningDate)}
//                 />
//                 <Field
//                   label="Date of Birth"
//                   name="dateOfBirth"
//                   type="date"
//                   defaultValue={safeDate(selectedStaff.dateOfBirth)}
//                 />
//                 <Field
//                   label="Salary"
//                   name="salary"
//                   type="number"
//                   step="0.01"
//                   defaultValue={selectedStaff.salary}
//                 />
//                 <Field label="CNIC" name="cnic" defaultValue={selectedStaff.cnic} />
//                 <Field label="City" name="city" defaultValue={selectedStaff.city} />
//                 <Field label="Address" name="address" defaultValue={selectedStaff.address} />
//               </div>

//               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                 <div className="space-y-2">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">
//                     Gender
//                   </label>
//                   <select
//                     name="gender"
//                     defaultValue={selectedStaff.gender || ''}
//                     className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
//                   >
//                     <option value="">Select gender</option>
//                     <option value="male">Male</option>
//                     <option value="female">Female</option>
//                     <option value="other">Other</option>
//                   </select>
//                 </div>

//                 <div className="space-y-2">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">
//                     Status
//                   </label>
//                   <select
//                     name="status"
//                     defaultValue={selectedStaff.status}
//                     className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
//                   >
//                     <option value="active">Active</option>
//                     <option value="on_leave">On Leave</option>
//                     <option value="suspended">Suspended</option>
//                     <option value="terminated">Terminated</option>
//                     <option value="resigned">Resigned</option>
//                   </select>
//                 </div>
//               </div>

//               {isDeliveryRole(normalizeRole(selectedStaff)) && (
//                 <div className="space-y-4 p-4 rounded-2xl border border-indigo-500/20 bg-indigo-500/10">
//                   <div className="flex items-center gap-2 text-indigo-200 font-black uppercase text-xs tracking-widest">
//                     <BadgeCheck className="w-4 h-4" />
//                     Delivery / Driver Details
//                   </div>

//                   <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//                     <Field
//                       label="Vehicle Type"
//                       name="vehicleType"
//                       defaultValue={selectedStaff.vehicleType}
//                     />
//                     <Field
//                       label="Vehicle Number"
//                       name="vehicleNumber"
//                       defaultValue={selectedStaff.vehicleNumber}
//                     />
//                     <Field
//                       label="Vehicle Registration"
//                       name="vehicleRegistration"
//                       defaultValue={selectedStaff.vehicleRegistration}
//                     />
//                   </div>
//                 </div>
//               )}

//               {isManagerRole(normalizeRole(selectedStaff)) && (
//                 <div className="space-y-4 p-4 rounded-2xl border border-purple-500/20 bg-purple-500/10 text-purple-100">
//                   <div className="flex items-center gap-2 font-black uppercase text-xs tracking-widest">
//                     <Shield className="w-4 h-4" />
//                     Manager Profile
//                   </div>
//                   <p className="text-sm text-purple-100/80">
//                     Manager access is controlled by the branch assigned during creation. Salary, attendance,
//                     deductions, and approvals are managed from the payroll module.
//                   </p>
//                 </div>
//               )}

//               <div className="space-y-2">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">
//                   Emergency Contact
//                 </label>
//                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//                   <input
//                     name="emergencyContact[name]"
//                     defaultValue={selectedStaff.emergencyContact?.name}
//                     placeholder="Name"
//                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50 text-sm"
//                   />
//                   <input
//                     name="emergencyContact[relationship]"
//                     defaultValue={selectedStaff.emergencyContact?.relationship}
//                     placeholder="Relationship"
//                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50 text-sm"
//                   />
//                   <input
//                     name="emergencyContact[phone]"
//                     defaultValue={selectedStaff.emergencyContact?.phone}
//                     placeholder="Phone"
//                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50 text-sm"
//                   />
//                 </div>
//               </div>

//               <div className="space-y-2">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">
//                   Notes
//                 </label>
//                 <textarea
//                   name="notes"
//                   rows={4}
//                   defaultValue={selectedStaff.notes}
//                   className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
//                   placeholder="Optional notes..."
//                 />
//               </div>

//               <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-5">
//                 <div className="flex items-center gap-2 text-white font-black uppercase text-xs tracking-widest">
//                   <FileText className="w-4 h-4" />
//                   Documents & Verification
//                 </div>

//                 <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//                   <select
//                     value={docType}
//                     onChange={(e) => setDocType(e.target.value)}
//                     className="px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
//                   >
//                     <option value="cnic">CNIC</option>
//                     <option value="license">License</option>
//                     <option value="bike_registration">Bike Registration</option>
//                     <option value="certificate">Certificate</option>
//                     <option value="experience_letter">Experience Letter</option>
//                     <option value="medical">Medical</option>
//                     <option value="police_clearance">Police Clearance</option>
//                     <option value="other">Other</option>
//                   </select>

//                   <input
//                     value={docLabel}
//                     onChange={(e) => setDocLabel(e.target.value)}
//                     placeholder="Label"
//                     className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
//                   />

//                   <input
//                     value={docNumber}
//                     onChange={(e) => setDocNumber(e.target.value)}
//                     placeholder="Number"
//                     className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
//                   />

//                   <button
//                     type="button"
//                     onClick={handleAddDocument}
//                     disabled={addDocument.isPending}
//                     className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black"
//                   >
//                     {addDocument.isPending ? (
//                       <Loader2 className="w-4 h-4 animate-spin" />
//                     ) : (
//                       <Plus className="w-4 h-4" />
//                     )}
//                     Add Document
//                   </button>
//                 </div>

//                 <textarea
//                   value={docNotes}
//                   onChange={(e) => setDocNotes(e.target.value)}
//                   rows={2}
//                   placeholder="Document notes..."
//                   className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
//                 />

//                 <div className="space-y-3">
//                   {(selectedStaff.documents || []).length > 0 ? (
//                     selectedStaff.documents!.map((doc) => (
//                       <div
//                         key={doc._id}
//                         className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 p-4 rounded-2xl border border-white/10 bg-black/20"
//                       >
//                         <div>
//                           <div className="text-white font-bold capitalize">
//                             {doc.label || doc.type.replaceAll('_', ' ')}
//                           </div>
//                           <div className="text-xs text-gray-400">
//                             {doc.number ? `No: ${doc.number}` : 'No number'} •{' '}
//                             {doc.isVerified ? 'Verified' : 'Not verified'}
//                           </div>
//                         </div>

//                         <div className="flex items-center gap-2">
//                           <button
//                             type="button"
//                             onClick={() => handleVerifyDoc(doc._id, true)}
//                             className="px-4 py-2 rounded-xl bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-white text-sm font-bold"
//                           >
//                             Verify
//                           </button>
//                           <button
//                             type="button"
//                             onClick={() => handleVerifyDoc(doc._id, false)}
//                             className="px-4 py-2 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white text-sm font-bold"
//                           >
//                             Unverify
//                           </button>
//                         </div>
//                       </div>
//                     ))
//                   ) : (
//                     <div className="text-sm text-gray-400">No documents added yet.</div>
//                   )}
//                 </div>
//               </div>

//               <button
//                 type="submit"
//                 disabled={updateStaff.isPending}
//                 className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-black text-lg shadow-xl shadow-indigo-500/20 mt-4 flex items-center justify-center gap-2"
//               >
//                 {updateStaff.isPending ? (
//                   <Loader2 className="w-6 h-6 animate-spin" />
//                 ) : (
//                   'SAVE PROFILE'
//                 )}
//               </button>
//             </form>
//           </GlassCard>
//         </div>
//       )}
//     </div>
//   );
// };

// const Field = ({
//   label,
//   name,
//   type = 'text',
//   defaultValue,
//   placeholder,
//   required,
//   step,
// }: {
//   label: string;
//   name: string;
//   type?: string;
//   defaultValue?: any;
//   placeholder?: string;
//   required?: boolean;
//   step?: string;
// }) => {
//   return (
//     <div className="space-y-2">
//       <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">
//         {label}
//       </label>
//       <input
//         name={name}
//         type={type}
//         defaultValue={defaultValue}
//         placeholder={placeholder}
//         required={required}
//         step={step}
//         className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
//       />
//     </div>
//   );
// };

// const StaffCard = ({
//   member,
//   onDelete,
//   onEdit,
//   onSetupProfile,
//   branchName,
// }: {
//   member: StaffMember;
//   onDelete: () => void;
//   onEdit: () => void;
//   onSetupProfile: () => void;
//   branchName: string;
//   isAdminView: boolean;
// }) => {
//   const user = typeof member.userId === 'object' ? member.userId : undefined;
//   const displayName = member.name || user?.name || 'Unknown';
//   const email = member.email || user?.email || '';
//   const phone = member.phone || user?.phone || '';
//   const role = normalizeRole(member);
//   const isManager = role === 'manager';

//   return (
//     <GlassCard className="p-6 group relative overflow-hidden transition-all hover:translate-y-[-4px]">
//       <div
//         className={`absolute -right-12 -top-12 w-32 h-32 rounded-full blur-[40px] group-hover:opacity-100 transition-all ${
//           isManager
//             ? 'bg-purple-600/5 group-hover:bg-purple-600/10'
//             : 'bg-indigo-600/5 group-hover:bg-indigo-600/10'
//         }`}
//       />

//       <div className="flex flex-col h-full relative z-10">
//         <div className="flex justify-between items-start mb-4">
//           <div className="flex items-center gap-3">
//             <div
//               className={`w-14 h-14 rounded-2xl border border-white/10 flex items-center justify-center text-white font-black text-xl shadow-inner uppercase ${
//                 isManager
//                   ? 'bg-gradient-to-br from-purple-900 to-purple-800'
//                   : 'bg-gradient-to-br from-gray-800 to-gray-900'
//               }`}
//             >
//               {displayName.charAt(0)}
//             </div>
//             <div>
//               <h3 className="font-bold text-white leading-tight">{displayName}</h3>
//               <span className="text-xs text-gray-400 font-medium">{staffRoleLabel(role)}</span>
//             </div>
//           </div>

//           <div className="flex gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all">
//             <button
//               onClick={onSetupProfile}
//               className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-white"
//               title="Setup profile"
//             >
//               <Settings className="w-4 h-4" />
//             </button>
//             <button
//               onClick={onEdit}
//               className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500 hover:text-white"
//               title="Edit profile"
//             >
//               <Edit className="w-4 h-4" />
//             </button>
//             <button
//               onClick={onDelete}
//               className="p-2.5 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white"
//               title="Delete staff"
//             >
//               <Trash2 className="w-4 h-4" />
//             </button>
//           </div>
//         </div>

//         <div className="space-y-2 mt-auto">
//           <div className="flex items-center gap-2 text-gray-500 text-xs font-medium">
//             <Mail className="w-3.5 h-3.5" /> {email}
//           </div>
//           {phone && (
//             <div className="flex items-center gap-2 text-gray-500 text-xs font-medium">
//               <Shield className="w-3.5 h-3.5" /> {phone}
//             </div>
//           )}
//           <div className="flex items-center gap-2 text-gray-500 text-xs font-medium">
//             <MapPin className="w-3.5 h-3.5" /> {branchName}
//           </div>
//           {isManager && (
//             <div className="flex items-center gap-2 text-purple-400 text-xs font-medium">
//               <Shield className="w-3.5 h-3.5" />
//               Manager
//             </div>
//           )}
//           <div className="flex items-center gap-2 text-gray-500 text-xs font-medium">
//             <BadgeCheck className="w-3.5 h-3.5" />
//             {member.documents?.length || 0} document(s)
//           </div>
//         </div>

//         <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
//           <div className="flex items-center gap-2">
//             <div
//               className={`w-2 h-2 rounded-full ${
//                 member.status === 'active'
//                   ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]'
//                   : 'bg-rose-500'
//               }`}
//             />
//             <span
//               className={`text-[10px] font-bold uppercase tracking-widest ${
//                 member.status === 'active' ? 'text-emerald-400' : 'text-rose-400'
//               }`}
//             >
//               {member.status}
//             </span>
//           </div>
//           <button
//             onClick={onSetupProfile}
//             className="text-[10px] font-black text-gray-400 uppercase tracking-widest hover:text-white transition-colors"
//           >
//             Setup Profile
//           </button>
//         </div>
//       </div>
//     </GlassCard>
//   );
// };



import React, { useMemo, useState } from 'react';
import {
  UserPlus,
  Settings,
  Shield,
  MapPin,
  Mail,
  Trash2,
  Search,
  Loader2,
  X,
  Check,
  Edit,
  FileText,
  BadgeCheck,
  Plus,
  Clock,
} from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import {
  useStaffList,
  useCreateStaff,
  useUpdateStaff,
  useDeleteStaff,
  useAddStaffDocument,
  useVerifyStaffDocument,
} from '../hooks/staff';
import { useBranchesQuery } from '../hooks/branch';
import { useBranch } from '../context/BranchContext';
import { useAuth } from '../context/AuthContext';
import {
  StaffMember,
  CreateStaffInput,
  UpdateStaffInput,
  StaffRole,
  AddDocumentInput,
  VerifyDocumentInput,
} from '../services/staffService';

const STAFF_ROLES = [
  'waiter',
  'chef',
  'kitchen',
  'delivery',
  'cashier',
  'cleaner',
  'security',
  'other',
] as const;

const ADMIN_ROLES = ['manager', ...STAFF_ROLES] as const;

type CreateMode = 'manager' | 'staff';
type StaffRoleValue = (typeof ADMIN_ROLES)[number];
type StaffOnlyRoleValue = (typeof STAFF_ROLES)[number];

function staffRoleLabel(value: string) {
  switch (value) {
    case 'waiter':
      return 'Waiter';
    case 'chef':
      return 'Chef';
    case 'kitchen':
      return 'Kitchen';
    case 'delivery':
      return 'Delivery';
    case 'cashier':
      return 'Cashier';
    case 'cleaner':
      return 'Cleaner';
    case 'security':
      return 'Security';
    case 'manager':
      return 'Manager';
    default:
      return 'Other';
  }
}

function toStringValue(value: FormDataEntryValue | null) {
  return String(value || '').trim();
}

function safeDate(value?: string) {
  return value ? value.slice(0, 10) : '';
}

function getBranchName(branches: any[], branchId: string | undefined) {
  if (!branchId) return 'your branch';
  return branches.find((b: any) => b._id === branchId)?.name || 'your branch';
}

function isDeliveryRole(role?: string) {
  return role === 'delivery';
}

function isManagerRole(role?: string) {
  return role === 'manager';
}

function buildEmergencyContact(formData: FormData) {
  const name = toStringValue(formData.get('emergencyContact[name]'));
  const relationship = toStringValue(formData.get('emergencyContact[relationship]'));
  const phone = toStringValue(formData.get('emergencyContact[phone]'));

  if (!name && !relationship && !phone) return undefined;
  return { name, relationship, phone };
}

function formatPkTime(time: string) {
  if (!time) return '--';
  const [h, m] = time.split(':').map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toLocaleTimeString('en-PK', {
    timeZone: 'Asia/Karachi',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export const StaffManagementView = () => {
  const { user: currentUser } = useAuth();
  const { selectedBranchId } = useBranch();
  const { data: branches = [] } = useBranchesQuery();

  // const effectiveBranchId =
  //   currentUser?.role === 'manager'
  //     ? String(currentUser?.branchId || '')
  //     : selectedBranchId && selectedBranchId !== 'all'
  //       ? selectedBranchId
  //       : String(currentUser?.branchId || '');

  const effectiveBranchId =
  selectedBranchId && selectedBranchId !== 'all'
    ? selectedBranchId
    : currentUser?.role === 'manager'
      ? String(
          currentUser?.branchId ||
          // currentUser?.staffProfile?.branchId ||
          // currentUser?.assignedBranch?._id ||
          ''
        )
      : String(currentUser?.branchId || '');

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createMode, setCreateMode] = useState<CreateMode>('staff');
  const [createRole, setCreateRole] = useState<StaffOnlyRoleValue>('waiter');

  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const [docType, setDocType] = useState('cnic');
  const [docLabel, setDocLabel] = useState('');
  const [docNumber, setDocNumber] = useState('');
  const [docNotes, setDocNotes] = useState('');

  const canCreateStaff = currentUser?.role === 'manager' || currentUser?.role === 'admin';
  const branchName = getBranchName(branches, effectiveBranchId);
  // const hasBranchSelected = !!effectiveBranchId;
  const hasBranchSelected =
  Boolean(effectiveBranchId && effectiveBranchId !== 'all');

  const { data: staffData, isLoading } = useStaffList(
    {
      search: searchTerm || undefined,
      status: statusFilter || undefined,
      role: roleFilter || undefined,
    },
    effectiveBranchId,
  );

  const createStaff = useCreateStaff();
  const updateStaff = useUpdateStaff();
  const deleteStaff = useDeleteStaff();
  const addDocument = useAddStaffDocument();
  const verifyDocument = useVerifyStaffDocument();

  const visibleStaff = useMemo(() => {
    const list = staffData?.staff || [];

    if (currentUser?.role === 'manager') {
      return list.filter((member) => {
        const role = member.role || (typeof member.userId === 'object' ? member.userId?.role : undefined);
        return role !== 'manager';
      });
    }

    return list;
  }, [staffData, currentUser?.role]);

  const openCreateForm = (mode: CreateMode) => {
    if (!hasBranchSelected) return;
    setCreateMode(mode);
    setCreateRole('waiter');
    setIsCreateModalOpen(true);
  };

  const closeCreateForm = () => setIsCreateModalOpen(false);

  const openProfileSetup = (member: StaffMember) => {
    setSelectedStaff(member);
    setIsProfileModalOpen(true);
    setDocType('cnic');
    setDocLabel('');
    setDocNumber('');
    setDocNotes('');
  };

  const closeProfileSetup = () => {
    setIsProfileModalOpen(false);
    setSelectedStaff(null);
  };

  const handleCreateStaff = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!hasBranchSelected) return;

    const formData = new FormData(e.currentTarget);

    const name = toStringValue(formData.get('name'));
    const email = toStringValue(formData.get('email'));
    const password = toStringValue(formData.get('password'));
    const phone = toStringValue(formData.get('phone')) || undefined;

    const branchId =
      currentUser?.role === 'admin'
        ? toStringValue(formData.get('branchId'))
        : effectiveBranchId;

    const payload: CreateStaffInput = {
      name,
      email,
      password,
      phone,
      role: createMode === 'manager' ? 'manager' : createRole,
      branchId,
      managerScope:
        currentUser?.role === 'admin'
          ? (toStringValue(formData.get('managerScope')) === 'restaurant' ? 'restaurant' : 'branch')
          : 'branch',
    };

    if (!payload.name || !payload.email || !payload.password || !payload.branchId) return;

    const result = await createStaff.mutateAsync(payload);
    setIsCreateModalOpen(false);
    e.currentTarget.reset();

    if (result?.temporaryPassword) {
      window.alert(`Created successfully. Temporary password: ${result.temporaryPassword}`);
    }
  };

  const handleSetupProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedStaff) return;

    const formData = new FormData(e.currentTarget);

    const selectedRole = toStringValue(formData.get('role')) || selectedStaff.role || 'other';
    const safeRoleForManager =
      currentUser?.role === 'admin'
        ? selectedRole
        : selectedStaff.role || (typeof selectedStaff.userId === 'object' ? selectedStaff.userId?.role : 'other');

    const payload: UpdateStaffInput = {
      name: toStringValue(formData.get('name')) || undefined,
      email: toStringValue(formData.get('email')) || undefined,
      phone: toStringValue(formData.get('phone')) || undefined,
      role: currentUser?.role === 'admin' ? (safeRoleForManager as StaffRole) : undefined,
      employmentType: (toStringValue(formData.get('employmentType')) || undefined) as any,
      joiningDate: toStringValue(formData.get('joiningDate')) || undefined,
      dateOfBirth: toStringValue(formData.get('dateOfBirth')) || undefined,
      status: (toStringValue(formData.get('status')) || undefined) as any,
      salary: formData.get('salary') ? Number(formData.get('salary')) : undefined,
      address: toStringValue(formData.get('address')) || undefined,
      city: toStringValue(formData.get('city')) || undefined,
      cnic: toStringValue(formData.get('cnic')) || undefined,
      gender: (toStringValue(formData.get('gender')) || undefined) as any,
      vehicleType: toStringValue(formData.get('vehicleType')) || undefined,
      vehicleNumber: toStringValue(formData.get('vehicleNumber')) || undefined,
      vehicleRegistration: toStringValue(formData.get('vehicleRegistration')) || undefined,
      notes: toStringValue(formData.get('notes')) || undefined,
      emergencyContact: buildEmergencyContact(formData),
    };

    await updateStaff.mutateAsync({ id: selectedStaff._id, input: payload });
    closeProfileSetup();
  };

  const handleAddDocument = async () => {
    if (!selectedStaff) return;

    await addDocument.mutateAsync({
      staffId: selectedStaff._id,
      input: {
        type: docType,
        label: docLabel || undefined,
        number: docNumber || undefined,
        notes: docNotes || undefined,
      } as AddDocumentInput,
    });

    setDocType('cnic');
    setDocLabel('');
    setDocNumber('');
    setDocNotes('');
  };

  const handleVerifyDoc = async (docId: string, isVerified: boolean) => {
    if (!selectedStaff) return;

    const input: VerifyDocumentInput = {
      isVerified,
      notes: isVerified ? 'Verified from setup profile' : 'Marked as unverified',
    };

    await verifyDocument.mutateAsync({
      staffId: selectedStaff._id,
      docId,
      input,
    });
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm('Are you sure you want to remove this staff member?');
    if (!confirmed) return;
    await deleteStaff.mutateAsync(id);
  };

  const createRoleOptions = currentUser?.role === 'admin' ? ADMIN_ROLES : STAFF_ROLES;
  const setupRoleOptions = currentUser?.role === 'admin' ? ADMIN_ROLES : STAFF_ROLES;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            {currentUser?.role === 'admin' ? 'Manager Management' : 'Staff Management'}
          </h1>
          <p className="text-gray-400 font-medium mt-1">
            {currentUser?.role === 'admin'
              ? 'Admin creates managers only and can view staff of the selected branch.'
              : `Manage staff for ${branchName}.`}
          </p>
        </div>

        <div className="flex gap-3">
          {currentUser?.role === 'admin' ? (
            <button
              onClick={() => openCreateForm('manager')}
              disabled={!hasBranchSelected}
              className="flex items-center px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl shadow-xl shadow-indigo-500/20 transition-all font-black text-sm uppercase tracking-widest"
            >
              <UserPlus className="w-5 h-5 mr-2" />
              Add Manager
            </button>
          ) : (
            <button
              onClick={() => openCreateForm('staff')}
              disabled={!canCreateStaff || !hasBranchSelected}
              className="flex items-center px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl shadow-xl shadow-indigo-500/20 transition-all font-black text-sm uppercase tracking-widest"
            >
              <UserPlus className="w-5 h-5 mr-2" />
              Add Staff
            </button>
          )}
        </div>
      </div>

      {/* {!hasBranchSelected && (
        <GlassCard className="p-4 border border-amber-400/20 bg-amber-400/10 text-amber-200">
          Select a branch first to view or create staff.
        </GlassCard>
      )} */}

      {!hasBranchSelected && currentUser?.role !== "manager" && (
 <GlassCard className="p-4 border border-amber-400/20 bg-amber-400/10 text-amber-200">
   Select a branch first to view or create staff.
 </GlassCard>
)}

      <GlassCard className="p-4 flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input
            type="text"
            placeholder="Search by name, email, employee code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500/50 transition-all"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
        >
          <option value="">All Roles</option>
          {currentUser?.role === 'admin' && <option value="manager">Manager</option>}
          {STAFF_ROLES.map((role) => (
            <option key={role} value={role}>
              {staffRoleLabel(role)}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="on_leave">On Leave</option>
          <option value="suspended">Suspended</option>
          <option value="terminated">Terminated</option>
          <option value="resigned">Resigned</option>
        </select>
      </GlassCard>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          [...Array(6)].map((_, i) => (
            <div key={i} className="h-64 rounded-3xl bg-white/5 animate-pulse" />
          ))
        ) : visibleStaff.length ? (
          visibleStaff.map((member) => (
            <StaffCard
              key={member._id}
              member={member}
              onDelete={() => handleDelete(member._id)}
              onEdit={() => openProfileSetup(member)}
              onSetupProfile={() => openProfileSetup(member)}
              branchName={branchName}
              isAdminView={currentUser?.role === 'admin'}
            />
          ))
        ) : (
          <div className="col-span-full rounded-3xl border border-white/10 bg-white/5 p-8 text-center text-gray-400">
            No staff found.
          </div>
        )}
      </div>

      {isCreateModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={closeCreateForm} />
          <GlassCard className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="sticky top-0 z-10 flex justify-between items-center mb-8 bg-gradient-to-r from-gray-900/95 via-gray-900/95 to-gray-900/95 -mx-8 px-8 py-4">
              <h2 className="text-2xl font-black text-white">
                Create {createMode === 'manager' ? 'Manager' : 'Staff'}
              </h2>
              <button onClick={closeCreateForm} className="p-2 text-gray-500 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleCreateStaff} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Field label="Full Name" name="name" placeholder="e.g. John Doe" required />
                <Field
                  label="Email Address"
                  name="email"
                  type="email"
                  placeholder="john@example.com"
                  required
                />
                <Field
                  label="Password"
                  name="password"
                  type="password"
                  placeholder="Temporary password"
                  required
                />
                <Field label="Phone Number" name="phone" type="tel" placeholder="+92 300 1234567" />
              </div>

              {createMode === 'staff' && (
                <div className="space-y-3">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">
                    Role
                  </label>
                  <select
                    name="role"
                    value={createRole}
                    onChange={(e) => setCreateRole(e.target.value as StaffOnlyRoleValue)}
                    className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
                  >
                    {createRoleOptions.map((role) => (
                      <option key={role} value={role}>
                        {staffRoleLabel(role)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {currentUser?.role === 'admin' && (
                <div className="space-y-3 p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
                  <label className="text-xs font-bold text-blue-300 uppercase tracking-widest px-1">
                    Manager Scope
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="managerScope"
                        value="restaurant"
                        defaultChecked
                        className="w-4 h-4 accent-blue-500"
                      />
                      <span className="text-sm text-gray-300">
                        <span className="font-bold text-white">Restaurant Manager</span>
                        <span className="block text-xs text-gray-400 mt-0.5">
                          Access all branches in the restaurant
                        </span>
                      </span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="managerScope"
                        value="branch"
                        className="w-4 h-4 accent-blue-500"
                      />
                      <span className="text-sm text-gray-300">
                        <span className="font-bold text-white">Branch Manager</span>
                        <span className="block text-xs text-gray-400 mt-0.5">
                          Access only their assigned branch
                        </span>
                      </span>
                    </label>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">
                  Assigned Branch
                </label>
                {currentUser?.role === 'admin' ? (
                  <select
                    name="branchId"
                    required
                    className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
                  >
                    <option value="">Select a branch</option>
                    {branches.map((b: any) => (
                      <option key={b._id} value={b._id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="w-full px-4 py-3 bg-indigo-500/10 border border-indigo-500/30 rounded-xl text-indigo-300 font-bold flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    Locked to: {branchName}
                    <input type="hidden" name="branchId" value={effectiveBranchId} />
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={createStaff.isPending}
                className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-black text-lg shadow-xl shadow-indigo-500/20 mt-4 flex items-center justify-center gap-2"
              >
                {createStaff.isPending ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  `CREATE ${createMode === 'manager' ? 'MANAGER' : 'STAFF'}`
                )}
              </button>
            </form>
          </GlassCard>
        </div>
      )}

      {isProfileModalOpen && selectedStaff && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={closeProfileSetup} />
          <GlassCard className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="sticky top-0 z-10 flex justify-between items-center mb-8 bg-gradient-to-r from-gray-900/95 via-gray-900/95 to-gray-900/95 -mx-8 px-8 py-4">
              <div>
                <h2 className="text-2xl font-black text-white">Setup Profile</h2>
                <p className="text-gray-400 text-sm mt-1">
                  {selectedStaff.name || 'Staff'} • {staffRoleLabel(selectedStaff.role || 'other')}
                </p>
              </div>
              <button onClick={closeProfileSetup} className="p-2 text-gray-500 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSetupProfile} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Field label="Full Name" name="name" defaultValue={selectedStaff.name} required />
                <Field
                  label="Email Address"
                  name="email"
                  type="email"
                  defaultValue={selectedStaff.email}
                  required
                />
                <Field label="Phone Number" name="phone" defaultValue={selectedStaff.phone} />

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">
                    Role
                  </label>
                  <select
                    name="role"
                    defaultValue={selectedStaff.role || 'other'}
                    className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
                  >
                    {setupRoleOptions.map((role) => (
                      <option key={role} value={role}>
                        {staffRoleLabel(role)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">
                    Employment Type
                  </label>
                  <select
                    name="employmentType"
                    defaultValue={selectedStaff.employmentType || 'full_time'}
                    className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
                  >
                    <option value="full_time">Full Time</option>
                    <option value="part_time">Part Time</option>
                    <option value="contract">Contract</option>
                    <option value="probation">Probation</option>
                  </select>
                </div>

                <Field
                  label="Joining Date"
                  name="joiningDate"
                  type="date"
                  defaultValue={safeDate(selectedStaff.joiningDate)}
                />
                <Field
                  label="Date of Birth"
                  name="dateOfBirth"
                  type="date"
                  defaultValue={safeDate(selectedStaff.dateOfBirth)}
                />
                <Field label="Salary" name="salary" type="number" step="0.01" defaultValue={selectedStaff.salary} />
                <Field label="CNIC" name="cnic" defaultValue={selectedStaff.cnic} />
                <Field label="City" name="city" defaultValue={selectedStaff.city} />
                <Field label="Address" name="address" defaultValue={selectedStaff.address} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">
                    Gender
                  </label>
                  <select
                    name="gender"
                    defaultValue={selectedStaff.gender || ''}
                    className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">
                    Status
                  </label>
                  <select
                    name="status"
                    defaultValue={selectedStaff.status}
                    className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
                  >
                    <option value="active">Active</option>
                    <option value="on_leave">On Leave</option>
                    <option value="suspended">Suspended</option>
                    <option value="terminated">Terminated</option>
                    <option value="resigned">Resigned</option>
                  </select>
                </div>
              </div>

              {isDeliveryRole(selectedStaff.role) && (
                <div className="space-y-4 p-4 rounded-2xl border border-indigo-500/20 bg-indigo-500/10">
                  <div className="flex items-center gap-2 text-indigo-200 font-black uppercase text-xs tracking-widest">
                    <BadgeCheck className="w-4 h-4" />
                    Delivery / Driver Details
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Field label="Vehicle Type" name="vehicleType" defaultValue={selectedStaff.vehicleType} />
                    <Field label="Vehicle Number" name="vehicleNumber" defaultValue={selectedStaff.vehicleNumber} />
                    <Field
                      label="Vehicle Registration"
                      name="vehicleRegistration"
                      defaultValue={selectedStaff.vehicleRegistration}
                    />
                  </div>
                </div>
              )}

              {isManagerRole(selectedStaff.role) && (
                <div className="space-y-4 p-4 rounded-2xl border border-purple-500/20 bg-purple-500/10 text-purple-100">
                  <div className="flex items-center gap-2 font-black uppercase text-xs tracking-widest">
                    <Shield className="w-4 h-4" />
                    Manager Profile
                  </div>
                  <p className="text-sm text-purple-100/80">
                    Manager access is controlled by the branch assigned during creation. Salary, attendance,
                    deductions, and approvals are managed from the payroll module.
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">
                  Emergency Contact
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input
                    name="emergencyContact[name]"
                    defaultValue={selectedStaff.emergencyContact?.name}
                    placeholder="Name"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50 text-sm"
                  />
                  <input
                    name="emergencyContact[relationship]"
                    defaultValue={selectedStaff.emergencyContact?.relationship}
                    placeholder="Relationship"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50 text-sm"
                  />
                  <input
                    name="emergencyContact[phone]"
                    defaultValue={selectedStaff.emergencyContact?.phone}
                    placeholder="Phone"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">
                  Notes
                </label>
                <textarea
                  name="notes"
                  rows={4}
                  defaultValue={selectedStaff.notes}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
                  placeholder="Optional notes..."
                />
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-5">
                <div className="flex items-center gap-2 text-white font-black uppercase text-xs tracking-widest">
                  <FileText className="w-4 h-4" />
                  Documents & Verification
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value)}
                    className="px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
                  >
                    <option value="cnic">CNIC</option>
                    <option value="license">License</option>
                    <option value="bike_registration">Bike Registration</option>
                    <option value="certificate">Certificate</option>
                    <option value="experience_letter">Experience Letter</option>
                    <option value="medical">Medical</option>
                    <option value="police_clearance">Police Clearance</option>
                    <option value="other">Other</option>
                  </select>

                  <input
                    value={docLabel}
                    onChange={(e) => setDocLabel(e.target.value)}
                    placeholder="Label"
                    className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
                  />

                  <input
                    value={docNumber}
                    onChange={(e) => setDocNumber(e.target.value)}
                    placeholder="Number"
                    className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
                  />

                  <button
                    type="button"
                    onClick={handleAddDocument}
                    disabled={addDocument.isPending}
                    className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black"
                  >
                    {addDocument.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                    Add Document
                  </button>
                </div>

                <textarea
                  value={docNotes}
                  onChange={(e) => setDocNotes(e.target.value)}
                  rows={2}
                  placeholder="Document notes..."
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
                />

                <div className="space-y-3">
                  {(selectedStaff.documents || []).length > 0 ? (
                    selectedStaff.documents!.map((doc) => (
                      <div
                        key={doc._id}
                        className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 p-4 rounded-2xl border border-white/10 bg-black/20"
                      >
                        <div>
                          <div className="text-white font-bold capitalize">
                            {doc.label || doc.type.replaceAll('_', ' ')}
                          </div>
                          <div className="text-xs text-gray-400">
                            {doc.number ? `No: ${doc.number}` : 'No number'} •{' '}
                            {doc.isVerified ? 'Verified' : 'Not verified'}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleVerifyDoc(doc._id, true)}
                            className="px-4 py-2 rounded-xl bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-white text-sm font-bold"
                          >
                            Verify
                          </button>
                          <button
                            type="button"
                            onClick={() => handleVerifyDoc(doc._id, false)}
                            className="px-4 py-2 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white text-sm font-bold"
                          >
                            Unverify
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-gray-400">No documents added yet.</div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={updateStaff.isPending}
                className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-black text-lg shadow-xl shadow-indigo-500/20 mt-4 flex items-center justify-center gap-2"
              >
                {updateStaff.isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : 'SAVE PROFILE'}
              </button>
            </form>
          </GlassCard>
        </div>
      )}
    </div>
  );
};

const Field = ({
  label,
  name,
  type = 'text',
  defaultValue,
  placeholder,
  required,
  step,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: any;
  placeholder?: string;
  required?: boolean;
  step?: string;
}) => {
  return (
    <div className="space-y-2">
      <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">{label}</label>
      <input
        name={name}
        type={type}
        defaultValue={defaultValue}
        placeholder={placeholder}
        required={required}
        step={step}
        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
      />
    </div>
  );
};

const StaffCard = ({
  member,
  onDelete,
  onEdit,
  onSetupProfile,
  branchName,
}: {
  member: StaffMember;
  onDelete: () => void;
  onEdit: () => void;
  onSetupProfile: () => void;
  branchName: string;
  isAdminView: boolean;
}) => {
  const user = typeof member.userId === 'object' ? member.userId : undefined;
  const displayName = member.name || user?.name || 'Unknown';
  const email = member.email || user?.email || '';
  const phone = member.phone || user?.phone || '';
  const role = member.role || user?.role || 'other';
  const isManager = role === 'manager';

  return (
    <GlassCard className="p-6 group relative overflow-hidden transition-all hover:translate-y-[-4px]">
      <div
        className={`absolute -right-12 -top-12 w-32 h-32 rounded-full blur-[40px] group-hover:opacity-100 transition-all ${
          isManager ? 'bg-purple-600/5 group-hover:bg-purple-600/10' : 'bg-indigo-600/5 group-hover:bg-indigo-600/10'
        }`}
      />

      <div className="flex flex-col h-full relative z-10">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-14 h-14 rounded-2xl border border-white/10 flex items-center justify-center text-white font-black text-xl shadow-inner uppercase ${
                isManager
                  ? 'bg-gradient-to-br from-purple-900 to-purple-800'
                  : 'bg-gradient-to-br from-gray-800 to-gray-900'
              }`}
            >
              {displayName.charAt(0)}
            </div>
            <div>
              <h3 className="font-bold text-white leading-tight">{displayName}</h3>
              <span className="text-xs text-gray-400 font-medium">{staffRoleLabel(role)}</span>
            </div>
          </div>

          <div className="flex gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all">
            <button
              onClick={onSetupProfile}
              className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-white"
              title="Setup profile"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              onClick={onEdit}
              className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500 hover:text-white"
              title="Edit profile"
            >
              <Edit className="w-4 h-4" />
            </button>
            <button
              onClick={onDelete}
              className="p-2.5 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white"
              title="Delete staff"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-2 mt-auto">
          <div className="flex items-center gap-2 text-gray-500 text-xs font-medium">
            <Mail className="w-3.5 h-3.5" /> {email}
          </div>
          {phone && (
            <div className="flex items-center gap-2 text-gray-500 text-xs font-medium">
              <Shield className="w-3.5 h-3.5" /> {phone}
            </div>
          )}
          <div className="flex items-center gap-2 text-gray-500 text-xs font-medium">
            <MapPin className="w-3.5 h-3.5" /> {branchName}
          </div>
          {member.currentShift?.shift ? (
  <div className="flex items-center gap-2 text-cyan-400 text-xs font-medium">
    <Clock className="w-3.5 h-3.5" />
    {member.currentShift.shift.name} • {formatPkTime(member.currentShift.shift.startTime)} - {formatPkTime(member.currentShift.shift.endTime)}
  </div>
) : (
  <div className="flex items-center gap-2 text-gray-500 text-xs font-medium">
    <Clock className="w-3.5 h-3.5" />
    No shift assigned
  </div>
)}
          {isManager && (
            <div className="flex items-center gap-2 text-purple-400 text-xs font-medium">
              <Shield className="w-3.5 h-3.5" />
              Manager
            </div>
          )}
          <div className="flex items-center gap-2 text-gray-500 text-xs font-medium">
            <BadgeCheck className="w-3.5 h-3.5" />
            {member.documents?.length || 0} document(s)
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${
                member.status === 'active'
                  ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]'
                  : 'bg-rose-500'
              }`}
            />
            <span
              className={`text-[10px] font-bold uppercase tracking-widest ${
                member.status === 'active' ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {member.status}
            </span>
          </div>
          <button
            onClick={onSetupProfile}
            className="text-[10px] font-black text-gray-400 uppercase tracking-widest hover:text-white transition-colors"
          >
            Setup Profile
          </button>
        </div>
      </div>
    </GlassCard>
  );
};