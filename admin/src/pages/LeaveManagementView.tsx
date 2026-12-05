// import React, { useState } from 'react';
// import { 
//   CalendarOff, Plus, AlertCircle, FileText, Check, X, Loader2, Calendar, ShieldAlert
// } from 'lucide-react';
// import { GlassCard } from '../components/ui/Cards';
// import { useBranch } from '../context/BranchContext';
// import { 
//   useLeaveList, 
//   useCreateLeave, 
//   useReviewLeave 
// } from '../hooks/leave';
// import { useStaffList } from '../hooks/staff';

// export const LeaveManagementView = () => {
//   const { selectedBranchId } = useBranch();
//   const [statusFilter, setStatusFilter] = useState('pending');
//   const [showApplyModal, setShowApplyModal] = useState(false);
//   const [reviewingRequest, setReviewingRequest] = useState<any | null>(null);

//   // Queries
//   const { data: leaves = [], isLoading } = useLeaveList({ status: statusFilter !== 'all' ? statusFilter : undefined });
//   const { data: staffData } = useStaffList({ limit: 100 });
//   const staffMembers = staffData?.staff || [];

//   // Mutations
//   const createLeaveMutation = useCreateLeave();
//   const reviewLeaveMutation = useReviewLeave();

//   const handleApplyLeave = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     const fd = new FormData(e.currentTarget);
//     const payload = {
//       staffId: fd.get('staffId') as string,
//       type: fd.get('type') as any,
//       from: fd.get('from') as string,
//       to: fd.get('to') as string,
//       reason: fd.get('reason') as string,
//     };

//     try {
//       await createLeaveMutation.mutateAsync(payload);
//       setShowApplyModal(false);
//     } catch (e) {
//       // toast in hook
//     }
//   };

//   const handleReviewSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     if (!reviewingRequest) return;
//     const fd = new FormData(e.currentTarget);
//     const status = fd.get('status') as 'approved' | 'rejected';
//     const reviewNote = fd.get('reviewNote') as string;

//     try {
//       await reviewLeaveMutation.mutateAsync({
//         id: reviewingRequest._id,
//         input: { status, reviewNote }
//       });
//       setReviewingRequest(null);
//     } catch (e) {
//       // toast in hook
//     }
//   };

//   return (
//     <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//         <div>
//           <h1 className="text-3xl font-black text-white tracking-tight">Leave Approvals</h1>
//           <p className="text-gray-400 font-medium mt-1">
//             Review shift absences, request logs, and manage approval status.
//           </p>
//         </div>
//         <button
//           onClick={() => setShowApplyModal(true)}
//           className="flex items-center px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white rounded-2xl shadow-xl shadow-indigo-500/20 transition-all font-black text-sm uppercase tracking-widest"
//         >
//           <Plus className="w-5 h-5 mr-2" /> Request Leave
//         </button>
//       </div>

//       {/* Tabs / Filters */}
//       <GlassCard className="p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
//         <div className="flex bg-white/5 border border-white/10 rounded-xl p-1 w-full md:w-auto">
//           {['all', 'pending', 'approved', 'rejected'].map(status => (
//             <button
//               key={status}
//               onClick={() => setStatusFilter(status)}
//               className={`flex-1 md:flex-none px-4 py-2 text-xs font-black uppercase tracking-wider rounded-lg transition-all ${
//                 statusFilter === status ? 'bg-indigo-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'
//               }`}
//             >
//               {status}
//             </button>
//           ))}
//         </div>
//       </GlassCard>

//       {/* List */}
//       {/* <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//         {isLoading ? (
//           [...Array(4)].map((_, i) => <div key={i} className="h-48 rounded-3xl bg-white/5 animate-pulse" />)
//         ) : leaves.length === 0 ? (
//           <div className="col-span-full py-16 text-center">
//             <CalendarOff className="w-12 h-12 text-gray-600 mx-auto mb-4" />
//             <p className="text-gray-400 font-semibold">No leave requests found</p>
//           </div>
//         ) : (
//           leaves.map((request: any) => (
//             <GlassCard key={request._id} className="p-6 relative flex flex-col justify-between">
//               <div>
//                 <div className="flex justify-between items-start mb-3">
//                   <div>
//                     <h3 className="font-bold text-white text-lg">{request.staffName || 'Staff Member'}</h3>
//                     <div className="flex items-center gap-2 mt-1">
//                       <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 text-[10px] font-black uppercase tracking-wider">
//                         {request.type}
//                       </span>
//                       <span className="text-[10px] text-gray-400 font-bold uppercase">
//                         {request.totalDays} {request.totalDays === 1 ? 'day' : 'days'}
//                       </span>
//                     </div>
//                   </div>
//                   <span className={`px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider ${
//                     request.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
//                     request.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
//                     'bg-rose-500/10 text-rose-400 border border-rose-500/20'
//                   }`}>
//                     {request.status}
//                   </span>
//                 </div>

//                 <p className="text-sm text-gray-400 bg-white/5 rounded-xl p-3 border border-white/5 my-4">
//                   "{request.reason}"
//                 </p>

//                 <div className="text-xs space-y-1 my-3">
//                   <div className="flex justify-between">
//                     <span className="text-gray-500 font-medium">Duration</span>
//                     <span className="text-gray-300 font-semibold">
//                       {new Date(request.from).toLocaleDateString()} to {new Date(request.to).toLocaleDateString()}
//                     </span>
//                   </div>
//                   {request.reviewNote && (
//                     <div className="flex justify-between">
//                       <span className="text-gray-500 font-medium">Review Note</span>
//                       <span className="text-gray-300 italic">"{request.reviewNote}"</span>
//                     </div>
//                   )}
//                 </div>
//               </div>

//               {request.status === 'pending' && (
//                 <div className="mt-4 pt-4 border-t border-white/5 flex gap-2">
//                   <button
//                     onClick={() => setReviewingRequest(request)}
//                     className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
//                   >
//                     <Check className="w-4 h-4" /> Review Decision
//                   </button>
//                 </div>
//               )}
//             </GlassCard>
//           ))
//         )}
//       </div> */}
//       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//   {isLoading ? (
//     [...Array(4)].map((_, i) => <div key={i} className="h-48 rounded-3xl bg-white/5 animate-pulse" />)
//   ) : !Array.isArray(leaves) || leaves.length === 0 ? ( 
//     // ^^^ This single check guarantees leaves is a valid array before proceeding
//     <div className="col-span-full py-16 text-center">
//       <CalendarOff className="w-12 h-12 text-gray-600 mx-auto mb-4" />
//       <p className="text-gray-400 font-semibold">No leave requests found</p>
//     </div>
//   ) : (
//     leaves.map((request: any) => (
//       <GlassCard key={request._id} className="p-6 relative flex flex-col justify-between">
//         <div>
//           <div className="flex justify-between items-start mb-3">
//             <div>
//               <h3 className="font-bold text-white text-lg">{request.staffName || 'Staff Member'}</h3>
//               <div className="flex items-center gap-2 mt-1">
//                 <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 text-[10px] font-black uppercase tracking-wider">
//                   {request.type}
//                 </span>
//                 <span className="text-[10px] text-gray-400 font-bold uppercase">
//                   {request.totalDays} {request.totalDays === 1 ? 'day' : 'days'}
//                 </span>
//               </div>
//             </div>
//             <span className={`px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider ${
//               request.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
//               request.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
//               'bg-rose-500/10 text-rose-400 border border-rose-500/20'
//             }`}>
//               {request.status}
//             </span>
//           </div>

//           <p className="text-sm text-gray-400 bg-white/5 rounded-xl p-3 border border-white/5 my-4">
//             "{request.reason}"
//           </p>

//           <div className="text-xs space-y-1 my-3">
//             <div className="flex justify-between">
//               <span className="text-gray-500 font-medium">Duration</span>
//               <span className="text-gray-300 font-semibold">
//                 {request.from ? new Date(request.from).toLocaleDateString() : 'N/A'} to {request.to ? new Date(request.to).toLocaleDateString() : 'N/A'}
//               </span>
//             </div>
//             {request.reviewNote && (
//               <div className="flex justify-between">
//                 <span className="text-gray-500 font-medium">Review Note</span>
//                 <span className="text-gray-300 italic">"{request.reviewNote}"</span>
//               </div>
//             )}
//           </div>
//         </div>

//         {request.status === 'pending' && (
//           <div className="mt-4 pt-4 border-t border-white/5 flex gap-2">
//             <button
//               onClick={() => setReviewingRequest(request)}
//               className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
//             >
//               <Check className="w-4 h-4" /> Review Decision
//             </button>
//           </div>
//         )}
//       </GlassCard>
//     ))
//   )}
// </div>

//       {/* Request Leave Modal */}
//       {showApplyModal && (
//         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
//           <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowApplyModal(false)} />
//           <GlassCard className="relative w-full max-w-md p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
//             <div className="flex justify-between items-center mb-6">
//               <h2 className="text-xl font-black text-white">Submit Leave Request</h2>
//               <button onClick={() => setShowApplyModal(false)} className="p-2 text-gray-500 hover:text-white transition-colors">
//                 <X className="w-6 h-6" />
//               </button>
//             </div>

//             <form onSubmit={handleApplyLeave} className="space-y-4">
//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Select Staff</label>
//                 <select name="staffId" required className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white">
//                   <option value="">Choose staff...</option>
//                   {staffMembers.map(s => <option key={s._id} value={s._id}>{s.name} ({s.position})</option>)}
//                 </select>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Leave Type</label>
//                 <select name="type" required className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white">
//                   <option value="sick">Sick Leave</option>
//                   <option value="casual">Casual Leave</option>
//                   <option value="annual">Annual Leave</option>
//                   <option value="unpaid">Unpaid Leave</option>
//                   <option value="emergency">Emergency Leave</option>
//                 </select>
//               </div>

//               <div className="grid grid-cols-2 gap-4">
//                 <div className="space-y-1">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">From Date</label>
//                   <input name="from" type="date" required className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white" />
//                 </div>
//                 <div className="space-y-1">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">To Date</label>
//                   <input name="to" type="date" required className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white" />
//                 </div>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Reason / Justification</label>
//                 <textarea name="reason" required className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white h-24 resize-none" placeholder="Provide reason..." />
//               </div>

//               <button
//                 type="submit"
//                 disabled={createLeaveMutation.isPending}
//                 className="w-full py-3.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-bold text-sm shadow-xl flex items-center justify-center gap-2"
//               >
//                 {createLeaveMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
//                 SUBMIT REQUEST
//               </button>
//             </form>
//           </GlassCard>
//         </div>
//       )}

//       {/* Review Leave Modal */}
//       {reviewingRequest && (
//         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
//           <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setReviewingRequest(null)} />
//           <GlassCard className="relative w-full max-w-md p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
//             <div className="flex justify-between items-center mb-6">
//               <h2 className="text-xl font-black text-white">Review Decision</h2>
//               <button onClick={() => setReviewingRequest(null)} className="p-2 text-gray-500 hover:text-white transition-colors">
//                 <X className="w-6 h-6" />
//               </button>
//             </div>

//             <form onSubmit={handleReviewSubmit} className="space-y-4">
//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Decision</label>
//                 <select name="status" required className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white">
//                   <option value="approved">Approve Request</option>
//                   <option value="rejected">Reject Request</option>
//                 </select>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Review Notes</label>
//                 <textarea name="reviewNote" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white h-24 resize-none" placeholder="e.g., Medical certificate verified..." />
//               </div>

//               <button
//                 type="submit"
//                 disabled={reviewLeaveMutation.isPending}
//                 className="w-full py-3.5 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl font-bold text-sm shadow-xl flex items-center justify-center gap-2"
//               >
//                 {reviewLeaveMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
//                 CONFIRM DECISION
//               </button>
//             </form>
//           </GlassCard>
//         </div>
//       )}
//     </div>
//   );
// };


// import React, { useMemo, useState } from 'react';
// import {
//   Plus,
//   Loader2,
//   Search,
//   X,
//   Check,
//   XCircle,
//   FileText,
//   Clock3,
// } from 'lucide-react';
// import { GlassCard } from '../components/ui/Cards';
// import { useAuth } from '../context/AuthContext';
// import { useBranch } from '../context/BranchContext';
// import { useStaffList } from '../hooks/staff';
// import {
//   useLeaveList,
//   useCreateLeave,
//   useApproveLeave,
//   useRejectLeave,
//   useCancelLeave,
// } from '../hooks/leave';
// import { LeaveRequest, LeaveType } from '../services/leaveService';
// import toast from 'react-hot-toast';

// const LEAVE_TYPES: LeaveType[] = [
//   'annual',
//   'sick',
//   'casual',
//   'unpaid',
//   'emergency',
//   'maternity',
//   'paternity',
// ];

// function fmtDate(value?: string) {
//   if (!value) return '—';
//   const d = new Date(value);
//   if (Number.isNaN(d.getTime())) return '—';
//   return new Intl.DateTimeFormat('en-PK', {
//     timeZone: 'Asia/Karachi',
//     dateStyle: 'medium',
//   }).format(d);
// }

// function staffLabel(item: LeaveRequest) {
//   const staff = typeof item.staffProfileId === 'object' ? item.staffProfileId : null;
//   const user = staff && typeof staff.userId === 'object' ? staff.userId : null;
//   return staff?.name || user?.name || 'Unknown';
// }

// export const LeaveManagementView = () => {
//   const { user } = useAuth();
//   const { selectedBranchId } = useBranch();
//   const branchReady = !!selectedBranchId && selectedBranchId !== 'all';

//   const isStaff = user?.role !== 'admin' && user?.role !== 'manager';
//   const isManagerOrAdmin = user?.role === 'manager' || user?.role === 'admin';

//   const [searchTerm, setSearchTerm] = useState('');
//   const [statusFilter, setStatusFilter] = useState<'pending' | 'approved' | 'rejected' | ''>('pending');
//   const [showCreateModal, setShowCreateModal] = useState(false);

//   const { data: staffData } = useStaffList(
//     { limit: 100 },
//     branchReady ? selectedBranchId : undefined,
//   );

//   const staffMembers = staffData?.staff || [];

//   const { data: leaveData, isLoading } = useLeaveList(
//     isStaff
//       ? {}
//       : {
//           status: statusFilter || undefined,
//         },
//   );

//   const createLeave = useCreateLeave();
//   const approveLeave = useApproveLeave();
//   const rejectLeave = useRejectLeave();
//   const cancelLeave = useCancelLeave();

//   const leaves = leaveData?.leaves || [];

//   const filteredLeaves = useMemo(() => {
//     const q = searchTerm.toLowerCase();
//     return leaves.filter((item) => {
//       const name = staffLabel(item).toLowerCase();
//       const type = item.leaveType.toLowerCase();
//       const reason = (item.reason || '').toLowerCase();
//       return name.includes(q) || type.includes(q) || reason.includes(q);
//     });
//   }, [leaves, searchTerm]);

//   const handleCreateLeave = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     const fd = new FormData(e.currentTarget);

//     const payload = {
//       staffProfileId: String(fd.get('staffProfileId') || '') || undefined,
//       leaveType: String(fd.get('leaveType') || 'casual') as LeaveType,
//       dateFrom: String(fd.get('dateFrom') || ''),
//       dateTo: String(fd.get('dateTo') || ''),
//       reason: String(fd.get('reason') || '').trim(),
//       isPaid: fd.get('isPaid') === 'on',
//     };

//     if (!payload.dateFrom || !payload.dateTo || !payload.reason) {
//       toast.error('Please fill all required fields');
//       return;
//     }

//     await createLeave.mutateAsync(payload);
//     setShowCreateModal(false);
//     e.currentTarget.reset();
//   };

//   const handleApprove = async (id: string) => {
//     await approveLeave.mutateAsync({ id, input: { isPaid: true } });
//   };

//   const handleReject = async (id: string) => {
//     const reason = window.prompt('Rejection reason?');
//     if (!reason) return;
//     await rejectLeave.mutateAsync({ id, input: { rejectionReason: reason } });
//   };

//   const handleCancel = async (id: string) => {
//     const ok = window.confirm('Cancel this leave request?');
//     if (!ok) return;
//     await cancelLeave.mutateAsync(id);
//   };

//   return (
//     <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//         <div>
//           <h1 className="text-3xl font-black text-white tracking-tight">Leave Management</h1>
//           <p className="text-gray-400 font-medium mt-1">
//             Paid and unpaid leave with branch-safe approvals for payroll later.
//           </p>
//         </div>

//         <button
//           onClick={() => setShowCreateModal(true)}
//           disabled={!branchReady}
//           className="flex items-center px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl shadow-xl shadow-indigo-500/20 transition-all font-black text-sm uppercase tracking-widest"
//         >
//           <Plus className="w-5 h-5 mr-2" />
//           New Leave
//         </button>
//       </div>

//       {!branchReady && (
//         <GlassCard className="p-4 border border-amber-400/20 bg-amber-400/10 text-amber-200">
//           Select one branch first.
//         </GlassCard>
//       )}

//       {!isStaff && (
//         <GlassCard className="p-4 flex flex-col md:flex-row gap-4">
//           <div className="flex-1 relative">
//             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
//             <input
//               type="text"
//               placeholder="Search by staff, type, reason..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500/50 transition-all"
//             />
//           </div>

//           <select
//             value={statusFilter}
//             onChange={(e) => setStatusFilter(e.target.value as any)}
//             className="px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
//           >
//             <option value="pending">Pending</option>
//             <option value="approved">Approved</option>
//             <option value="rejected">Rejected</option>
//           </select>
//         </GlassCard>
//       )}

//       <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//         <GlassCard className="p-5">
//           <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total</p>
//           <p className="text-2xl font-black text-white mt-1">{filteredLeaves.length}</p>
//         </GlassCard>
//         <GlassCard className="p-5">
//           <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Paid</p>
//           <p className="text-2xl font-black text-white mt-1">
//             {filteredLeaves.filter((l) => l.isPaid).length}
//           </p>
//         </GlassCard>
//         <GlassCard className="p-5">
//           <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Unpaid</p>
//           <p className="text-2xl font-black text-white mt-1">
//             {filteredLeaves.filter((l) => !l.isPaid).length}
//           </p>
//         </GlassCard>
//         <GlassCard className="p-5">
//           <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Pending</p>
//           <p className="text-2xl font-black text-white mt-1">
//             {filteredLeaves.filter((l) => l.status === 'pending').length}
//           </p>
//         </GlassCard>
//       </div>

//       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//         {isLoading ? (
//           [...Array(4)].map((_, i) => (
//             <div key={i} className="h-52 rounded-3xl bg-white/5 animate-pulse" />
//           ))
//         ) : filteredLeaves.length === 0 ? (
//           <div className="col-span-full py-16 text-center rounded-3xl border border-white/10 bg-white/5">
//             <FileText className="w-12 h-12 text-gray-600 mx-auto mb-4" />
//             <p className="text-gray-400 font-semibold">No leave requests found</p>
//           </div>
//         ) : (
//           filteredLeaves.map((leave) => {
//             const canAct = isManagerOrAdmin && leave.status === 'pending';
//             const canCancel = isStaff && leave.status === 'pending';

//             return (
//               <GlassCard key={leave._id} className="p-6 space-y-4">
//                 <div className="flex items-start justify-between gap-4">
//                   <div>
//                     <h3 className="text-lg font-bold text-white">{staffLabel(leave)}</h3>
//                     <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">
//                       {leave.leaveType} • {leave.isPaid ? 'Paid' : 'Unpaid'}
//                     </p>
//                   </div>

//                   <span
//                     className={`px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider ${
//                       leave.status === 'approved'
//                         ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
//                         : leave.status === 'rejected'
//                           ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
//                           : leave.status === 'cancelled'
//                             ? 'bg-gray-500/10 text-gray-400 border border-gray-500/20'
//                             : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
//                     }`}
//                   >
//                     {leave.status}
//                   </span>
//                 </div>

//                 <div className="grid grid-cols-2 gap-3 text-sm">
//                   <div className="space-y-1">
//                     <p className="text-gray-500 text-xs uppercase tracking-widest">From</p>
//                     <p className="text-white font-medium">{fmtDate(leave.dateFrom)}</p>
//                   </div>
//                   <div className="space-y-1">
//                     <p className="text-gray-500 text-xs uppercase tracking-widest">To</p>
//                     <p className="text-white font-medium">{fmtDate(leave.dateTo)}</p>
//                   </div>
//                   <div className="space-y-1">
//                     <p className="text-gray-500 text-xs uppercase tracking-widest">Days</p>
//                     <p className="text-white font-medium">{leave.totalDays}</p>
//                   </div>
//                   <div className="space-y-1">
//                     <p className="text-gray-500 text-xs uppercase tracking-widest">Reviewed</p>
//                     <p className="text-white font-medium">{leave.reviewedAt ? fmtDate(leave.reviewedAt) : '—'}</p>
//                   </div>
//                 </div>

//                 <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
//                   <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Reason</p>
//                   <p className="text-sm text-gray-300">{leave.reason}</p>
//                 </div>

//                 {leave.rejectionReason && (
//                   <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20">
//                     <p className="text-xs text-rose-300 uppercase tracking-widest mb-1">Rejection Reason</p>
//                     <p className="text-sm text-rose-200">{leave.rejectionReason}</p>
//                   </div>
//                 )}

//                 <div className="flex items-center gap-2 pt-2">
//                   {canAct && (
//                     <>
//                       <button
//                         onClick={() => handleApprove(leave._id)}
//                         className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-white text-sm font-bold"
//                       >
//                         <Check className="w-4 h-4" />
//                         Approve
//                       </button>
//                       <button
//                         onClick={() => handleReject(leave._id)}
//                         className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white text-sm font-bold"
//                       >
//                         <XCircle className="w-4 h-4" />
//                         Reject
//                       </button>
//                     </>
//                   )}

//                   {canCancel && (
//                     <button
//                       onClick={() => handleCancel(leave._id)}
//                       className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 text-gray-300 hover:bg-white/10 text-sm font-bold"
//                     >
//                       <Clock3 className="w-4 h-4" />
//                       Cancel
//                     </button>
//                   )}
//                 </div>
//               </GlassCard>
//             );
//           })
//         )}
//       </div>

//       {showCreateModal && (
//         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
//           <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowCreateModal(false)} />
//           <GlassCard className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto p-8 border border-white/10 shadow-2xl">
//             <div className="flex justify-between items-center mb-6">
//               <h2 className="text-2xl font-black text-white">Create Leave Request</h2>
//               <button onClick={() => setShowCreateModal(false)} className="p-2 text-gray-500 hover:text-white">
//                 <X className="w-6 h-6" />
//               </button>
//             </div>

//             <form onSubmit={handleCreateLeave} className="space-y-5">
//               {isManagerOrAdmin && (
//                 <div className="space-y-2">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Staff</label>
//                   <select
//                     name="staffProfileId"
//                     required
//                     className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
//                   >
//                     <option value="">Choose staff...</option>
//                     {staffMembers.map((s: any) => (
//                       <option key={s._id} value={s._id}>
//                         {s.name || s.userId?.name || 'Unknown'} ({s.userId?.role || s.role || 'other'})
//                       </option>
//                     ))}
//                   </select>
//                 </div>
//               )}

//               <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//                 <div className="space-y-2">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Leave Type</label>
//                   <select
//                     name="leaveType"
//                     defaultValue="casual"
//                     className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
//                   >
//                     {LEAVE_TYPES.map((type) => (
//                       <option key={type} value={type}>
//                         {type}
//                       </option>
//                     ))}
//                   </select>
//                 </div>

//                 <div className="space-y-2">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Payment</label>
//                   <label className="flex items-center gap-3 px-4 py-3 bg-white/5 border border-white/10 rounded-xl">
//                     <input type="checkbox" name="isPaid" defaultChecked className="w-4 h-4 accent-indigo-500" />
//                     <span className="text-sm text-white">Paid leave</span>
//                   </label>
//                 </div>

//                 <div className="space-y-2">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">From</label>
//                   <input
//                     name="dateFrom"
//                     type="date"
//                     required
//                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                   />
//                 </div>

//                 <div className="space-y-2">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">To</label>
//                   <input
//                     name="dateTo"
//                     type="date"
//                     required
//                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                   />
//                 </div>
//               </div>

//               <div className="space-y-2">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Reason</label>
//                 <textarea
//                   name="reason"
//                   rows={4}
//                   required
//                   className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                   placeholder="Write leave reason..."
//                 />
//               </div>

//               <button
//                 type="submit"
//                 disabled={createLeave.isPending}
//                 className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-black text-lg shadow-xl flex items-center justify-center gap-2"
//               >
//                 {createLeave.isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : 'SUBMIT LEAVE'}
//               </button>
//             </form>
//           </GlassCard>
//         </div>
//       )}
//     </div>
//   );
// };

// import React, { useMemo, useState } from 'react';
// import {
//   Plus,
//   Loader2,
//   Search,
//   X,
//   Check,
//   XCircle,
//   FileText,
//   Clock3,
// } from 'lucide-react';
// import { GlassCard } from '../components/ui/Cards';
// import { useAuth } from '../context/AuthContext';
// import { useBranch } from '../context/BranchContext';
// import { useStaffList } from '../hooks/staff';
// import {
//   useLeaveList,
//   useCreateLeave,
//   useApproveLeave,
//   useRejectLeave,
//   useCancelLeave,
// } from '../hooks/leave';
// import { LeaveRequest, LeaveType, LeaveStaffLite } from '../services/leaveService';
// import toast from 'react-hot-toast';

// const LEAVE_TYPES: LeaveType[] = [
//   'annual',
//   'sick',
//   'casual',
//   'unpaid',
//   'emergency',
//   'maternity',
//   'paternity',
// ];

// function fmtDate(value?: string) {
//   if (!value) return '—';
//   const d = new Date(value);
//   if (Number.isNaN(d.getTime())) return '—';
//   return new Intl.DateTimeFormat('en-PK', {
//     timeZone: 'Asia/Karachi',
//     dateStyle: 'medium',
//   }).format(d);
// }

// function getStaffObject(item: LeaveRequest): LeaveStaffLite | null {
//   return typeof item.staffProfileId === 'object' ? item.staffProfileId : null;
// }

// function getStaffUser(item: LeaveRequest) {
//   const staff = getStaffObject(item);
//   return staff && typeof staff.userId === 'object' ? staff.userId : null;
// }

// function staffLabel(item: LeaveRequest) {
//   const staff = getStaffObject(item);
//   const user = getStaffUser(item);
//   return user?.name || staff?.name || 'Unknown';
// }

// function staffRole(item: LeaveRequest) {
//   const user = getStaffUser(item);
//   return user?.role || 'other';
// }

// function getUserIdFromStaffMember(staff: any): string {
//   const user = staff?.userId;
//   if (user && typeof user === 'object') return user._id || '';
//   if (typeof user === 'string') return user;
//   return '';
// }

// export const LeaveManagementView = () => {
//   const { user } = useAuth();
//   const { selectedBranchId } = useBranch();
//   const branchReady = !!selectedBranchId && selectedBranchId !== 'all';

//   const isAdmin = user?.role === 'admin';
//   const isManager = user?.role === 'manager';
//   const isStaff = !isAdmin && !isManager;
//   const canManageLeave = isAdmin || isManager;

//   const [searchTerm, setSearchTerm] = useState('');
//   const [statusFilter, setStatusFilter] = useState<'pending' | 'approved' | 'rejected' | ''>('pending');
//   const [selectedStaffId, setSelectedStaffId] = useState('');
//   const [showCreateModal, setShowCreateModal] = useState(false);

//   const { data: staffData } = useStaffList(
//     { limit: 100 },
//     branchReady ? selectedBranchId : undefined,
//   );

//   const staffMembers = staffData?.staff || [];

//   const currentStaffProfileId = useMemo(() => {
//     const currentUserId = user?._id;
//     if (!currentUserId) return '';
//     const found = staffMembers.find((s: any) => getUserIdFromStaffMember(s) === currentUserId);
//     return found?._id || '';
//   }, [staffMembers, user?._id]);

//   const createStaffOptions = useMemo(() => {
//     if (isAdmin) return staffMembers;
//     if (isManager) {
//       return staffMembers.filter((s: any) => {
//         const role = (s?.role || (typeof s?.userId === 'object' ? s.userId?.role : '') || '').toLowerCase();
//         if (role === 'admin' || role === 'manager') return false;
//         if (s?._id === currentStaffProfileId) return false;
//         return true;
//       });
//     }
//     return [];
//   }, [staffMembers, isAdmin, isManager, currentStaffProfileId]);

//   const queryFilters = useMemo(() => {
//     if (isStaff) {
//       return {
//         staffProfileId: currentStaffProfileId || undefined,
//       };
//     }

//     return {
//       status: statusFilter || undefined,
//       staffProfileId: selectedStaffId || undefined,
//     };
//   }, [isStaff, currentStaffProfileId, statusFilter, selectedStaffId]);

//   const { data: leaveData, isLoading } = useLeaveList(queryFilters);

//   const createLeave = useCreateLeave();
//   const approveLeave = useApproveLeave();
//   const rejectLeave = useRejectLeave();
//   const cancelLeave = useCancelLeave();

//   const leaves = leaveData?.leaves || [];

//   const visibleLeaves = useMemo(() => {
//     let list = [...leaves];

//     if (isManager) {
//       list = list.filter((item) => {
//         const itemStaff = getStaffObject(item);
//         const itemUserId = itemStaff && typeof itemStaff.userId === 'object' ? itemStaff.userId._id : '';
//         const itemRole = staffRole(item).toLowerCase();

//         if (itemStaff?._id === currentStaffProfileId) return false;
//         if (itemUserId && user?._id && itemUserId === user._id) return false;
//         if (itemRole === 'manager' && itemUserId === user?._id) return false;
//         return true;
//       });
//     }

//     const q = searchTerm.toLowerCase();
//     return list.filter((item) => {
//       const name = staffLabel(item).toLowerCase();
//       const type = item.leaveType.toLowerCase();
//       const reason = (item.reason || '').toLowerCase();
//       return name.includes(q) || type.includes(q) || reason.includes(q);
//     });
//   }, [leaves, isManager, currentStaffProfileId, user?._id, searchTerm]);

//   const handleCreateLeave = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     const fd = new FormData(e.currentTarget);

//     const payload = {
//       staffProfileId: String(fd.get('staffProfileId') || '') || undefined,
//       leaveType: String(fd.get('leaveType') || 'casual') as LeaveType,
//       dateFrom: String(fd.get('dateFrom') || ''),
//       dateTo: String(fd.get('dateTo') || ''),
//       reason: String(fd.get('reason') || '').trim(),
//       isPaid: fd.get('isPaid') === 'on',
//     };

//     if (!payload.dateFrom || !payload.dateTo || !payload.reason) {
//       toast.error('Please fill all required fields');
//       return;
//     }

//     await createLeave.mutateAsync(payload);
//     setShowCreateModal(false);
//     e.currentTarget.reset();
//   };

//   const handleApprove = async (id: string) => {
//     await approveLeave.mutateAsync({ id, input: { isPaid: true } });
//   };

//   const handleReject = async (id: string) => {
//     const reason = window.prompt('Rejection reason?');
//     if (!reason) return;
//     await rejectLeave.mutateAsync({ id, input: { rejectionReason: reason } });
//   };

//   const handleCancel = async (id: string) => {
//     const ok = window.confirm('Cancel this leave request?');
//     if (!ok) return;
//     await cancelLeave.mutateAsync(id);
//   };

//   return (
//     <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//         <div>
//           <h1 className="text-3xl font-black text-white tracking-tight">Leave Management</h1>
//           <p className="text-gray-400 font-medium mt-1">
//             Paid and unpaid leave with branch-safe approvals for payroll later.
//           </p>
//         </div>

//         {canManageLeave && (
//           <button
//             onClick={() => setShowCreateModal(true)}
//             disabled={!branchReady}
//             className="flex items-center px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl shadow-xl shadow-indigo-500/20 transition-all font-black text-sm uppercase tracking-widest"
//           >
//             <Plus className="w-5 h-5 mr-2" />
//             New Leave
//           </button>
//         )}
//       </div>

//       {!branchReady && (
//         <GlassCard className="p-4 border border-amber-400/20 bg-amber-400/10 text-amber-200">
//           Select one branch first.
//         </GlassCard>
//       )}

//       {canManageLeave && (
//         <GlassCard className="p-4 flex flex-col md:flex-row gap-4">
//           <div className="flex-1 relative">
//             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
//             <input
//               type="text"
//               placeholder="Search by staff, type, reason..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500/50 transition-all"
//             />
//           </div>

//           <select
//             value={statusFilter}
//             onChange={(e) => setStatusFilter(e.target.value as any)}
//             className="px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
//           >
//             <option value="pending">Pending</option>
//             <option value="approved">Approved</option>
//             <option value="rejected">Rejected</option>
//           </select>

//           {!isStaff && (
//             <select
//               value={selectedStaffId}
//               onChange={(e) => setSelectedStaffId(e.target.value)}
//               className="px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
//             >
//               <option value="">All Staff</option>
//               {staffMembers.map((s: any) => (
//                 <option key={s._id} value={s._id}>
//                   {s.name || s.userId?.name || 'Unknown'} ({s.userId?.role || s.role || 'other'})
//                 </option>
//               ))}
//             </select>
//           )}
//         </GlassCard>
//       )}

//       <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//         <GlassCard className="p-5">
//           <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total</p>
//           <p className="text-2xl font-black text-white mt-1">{visibleLeaves.length}</p>
//         </GlassCard>
//         <GlassCard className="p-5">
//           <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Paid</p>
//           <p className="text-2xl font-black text-white mt-1">
//             {visibleLeaves.filter((l) => l.isPaid).length}
//           </p>
//         </GlassCard>
//         <GlassCard className="p-5">
//           <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Unpaid</p>
//           <p className="text-2xl font-black text-white mt-1">
//             {visibleLeaves.filter((l) => !l.isPaid).length}
//           </p>
//         </GlassCard>
//         <GlassCard className="p-5">
//           <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Pending</p>
//           <p className="text-2xl font-black text-white mt-1">
//             {visibleLeaves.filter((l) => l.status === 'pending').length}
//           </p>
//         </GlassCard>
//       </div>

//       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//         {isLoading ? (
//           [...Array(4)].map((_, i) => (
//             <div key={i} className="h-52 rounded-3xl bg-white/5 animate-pulse" />
//           ))
//         ) : visibleLeaves.length === 0 ? (
//           <div className="col-span-full py-16 text-center rounded-3xl border border-white/10 bg-white/5">
//             <FileText className="w-12 h-12 text-gray-600 mx-auto mb-4" />
//             <p className="text-gray-400 font-semibold">No leave requests found</p>
//           </div>
//         ) : (
//           visibleLeaves.map((leave) => {
//             const canAct = canManageLeave && leave.status === 'pending';
//             const canCancel = isStaff && leave.status === 'pending';

//             return (
//               <GlassCard key={leave._id} className="p-6 space-y-4">
//                 <div className="flex items-start justify-between gap-4">
//                   <div>
//                     <h3 className="text-lg font-bold text-white">{staffLabel(leave)}</h3>
//                     <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">
//                       {leave.leaveType} • {leave.isPaid ? 'Paid' : 'Unpaid'}
//                     </p>
//                   </div>

//                   <span
//                     className={`px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider ${
//                       leave.status === 'approved'
//                         ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
//                         : leave.status === 'rejected'
//                           ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
//                           : leave.status === 'cancelled'
//                             ? 'bg-gray-500/10 text-gray-400 border border-gray-500/20'
//                             : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
//                     }`}
//                   >
//                     {leave.status}
//                   </span>
//                 </div>

//                 <div className="grid grid-cols-2 gap-3 text-sm">
//                   <div className="space-y-1">
//                     <p className="text-gray-500 text-xs uppercase tracking-widest">From</p>
//                     <p className="text-white font-medium">{fmtDate(leave.dateFrom)}</p>
//                   </div>
//                   <div className="space-y-1">
//                     <p className="text-gray-500 text-xs uppercase tracking-widest">To</p>
//                     <p className="text-white font-medium">{fmtDate(leave.dateTo)}</p>
//                   </div>
//                   <div className="space-y-1">
//                     <p className="text-gray-500 text-xs uppercase tracking-widest">Days</p>
//                     <p className="text-white font-medium">{leave.totalDays}</p>
//                   </div>
//                   <div className="space-y-1">
//                     <p className="text-gray-500 text-xs uppercase tracking-widest">Reviewed</p>
//                     <p className="text-white font-medium">{leave.reviewedAt ? fmtDate(leave.reviewedAt) : '—'}</p>
//                   </div>
//                 </div>

//                 <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
//                   <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Reason</p>
//                   <p className="text-sm text-gray-300">{leave.reason}</p>
//                 </div>

//                 {leave.rejectionReason && (
//                   <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20">
//                     <p className="text-xs text-rose-300 uppercase tracking-widest mb-1">Rejection Reason</p>
//                     <p className="text-sm text-rose-200">{leave.rejectionReason}</p>
//                   </div>
//                 )}

//                 <div className="flex items-center gap-2 pt-2">
//                   {canAct && (
//                     <>
//                       <button
//                         onClick={() => handleApprove(leave._id)}
//                         className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-white text-sm font-bold"
//                       >
//                         <Check className="w-4 h-4" />
//                         Approve
//                       </button>
//                       <button
//                         onClick={() => handleReject(leave._id)}
//                         className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white text-sm font-bold"
//                       >
//                         <XCircle className="w-4 h-4" />
//                         Reject
//                       </button>
//                     </>
//                   )}

//                   {canCancel && (
//                     <button
//                       onClick={() => handleCancel(leave._id)}
//                       className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 text-gray-300 hover:bg-white/10 text-sm font-bold"
//                     >
//                       <Clock3 className="w-4 h-4" />
//                       Cancel
//                     </button>
//                   )}
//                 </div>
//               </GlassCard>
//             );
//           })
//         )}
//       </div>

//       {showCreateModal && canManageLeave && (
//         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
//           <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowCreateModal(false)} />
//           <GlassCard className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto p-8 border border-white/10 shadow-2xl">
//             <div className="flex justify-between items-center mb-6">
//               <h2 className="text-2xl font-black text-white">Create Leave Request</h2>
//               <button onClick={() => setShowCreateModal(false)} className="p-2 text-gray-500 hover:text-white">
//                 <X className="w-6 h-6" />
//               </button>
//             </div>

//             <form onSubmit={handleCreateLeave} className="space-y-5">
//               <div className="space-y-2">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Staff</label>
//                 <select
//                   name="staffProfileId"
//                   required
//                   className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
//                 >
//                   <option value="">Choose staff...</option>
//                   {createStaffOptions.map((s: any) => (
//                     <option key={s._id} value={s._id}>
//                       {s.name || s.userId?.name || 'Unknown'} ({s.userId?.role || s.role || 'other'})
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//                 <div className="space-y-2">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Leave Type</label>
//                   <select
//                     name="leaveType"
//                     defaultValue="casual"
//                     className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
//                   >
//                     {LEAVE_TYPES.map((type) => (
//                       <option key={type} value={type}>
//                         {type}
//                       </option>
//                     ))}
//                   </select>
//                 </div>

//                 <div className="space-y-2">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Payment</label>
//                   <label className="flex items-center gap-3 px-4 py-3 bg-white/5 border border-white/10 rounded-xl">
//                     <input type="checkbox" name="isPaid" defaultChecked className="w-4 h-4 accent-indigo-500" />
//                     <span className="text-sm text-white">Paid leave</span>
//                   </label>
//                 </div>

//                 <div className="space-y-2">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">From</label>
//                   <input
//                     name="dateFrom"
//                     type="date"
//                     required
//                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                   />
//                 </div>

//                 <div className="space-y-2">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">To</label>
//                   <input
//                     name="dateTo"
//                     type="date"
//                     required
//                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                   />
//                 </div>
//               </div>

//               <div className="space-y-2">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Reason</label>
//                 <textarea
//                   name="reason"
//                   rows={4}
//                   required
//                   className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                   placeholder="Write leave reason..."
//                 />
//               </div>

//               <button
//                 type="submit"
//                 disabled={createLeave.isPending}
//                 className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-black text-lg shadow-xl flex items-center justify-center gap-2"
//               >
//                 {createLeave.isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : 'SUBMIT LEAVE'}
//               </button>
//             </form>
//           </GlassCard>
//         </div>
//       )}
//     </div>
//   );
// };


// import React, { useMemo, useState } from 'react';
// import {
//   Plus,
//   Loader2,
//   Search,
//   X,
//   Check,
//   XCircle,
//   FileText,
//   Clock3,
//   ChevronLeft,
//   ChevronRight,
//   Filter,
// } from 'lucide-react';
// import { GlassCard } from '../components/ui/Cards';
// import { useAuth } from '../context/AuthContext';
// import { useBranch } from '../context/BranchContext';
// import { useStaffList } from '../hooks/staff';
// import {
//   useLeaveList,
//   useCreateLeave,
//   useApproveLeave,
//   useRejectLeave,
//   useCancelLeave,
// } from '../hooks/leave';
// import { LeaveRequest, LeaveType, LeaveStaffLite } from '../services/leaveService';
// import toast from 'react-hot-toast';

// const LEAVE_TYPES: LeaveType[] = [
//   'annual',
//   'sick',
//   'casual',
//   'unpaid',
//   'emergency',
//   'maternity',
//   'paternity',
// ];

// type StatusFilter = 'pending' | 'approved' | 'rejected' | 'cancelled' | '';

// function fmtDate(value?: string) {
//   if (!value) return '—';
//   const d = new Date(value);
//   if (Number.isNaN(d.getTime())) return '—';
//   return new Intl.DateTimeFormat('en-PK', {
//     timeZone: 'Asia/Karachi',
//     dateStyle: 'medium',
//   }).format(d);
// }

// function getStaffObject(item: LeaveRequest): LeaveStaffLite | null {
//   return typeof item.staffProfileId === 'object' ? item.staffProfileId : null;
// }

// function getStaffUser(item: LeaveRequest) {
//   const staff = getStaffObject(item);
//   return staff && typeof staff.userId === 'object' ? staff.userId : null;
// }

// function staffLabel(item: LeaveRequest) {
//   const staff = getStaffObject(item);
//   const user = getStaffUser(item);
//   return user?.name || staff?.name || 'Unknown';
// }

// function staffRole(item: LeaveRequest) {
//   const user = getStaffUser(item);
//   return user?.role || 'other';
// }

// function getUserIdFromStaffMember(staff: any): string {
//   const user = staff?.userId;
//   if (user && typeof user === 'object') return user._id || '';
//   if (typeof user === 'string') return user;
//   return '';
// }

// export const LeaveManagementView = () => {
//   const { user } = useAuth();
//   const { selectedBranchId } = useBranch();
//   const branchReady = !!selectedBranchId && selectedBranchId !== 'all';

//   const isAdmin = user?.role === 'admin';
//   const isManager = user?.role === 'manager';
//   const isStaff = !isAdmin && !isManager;
//   const canManageLeave = isAdmin || isManager;

//   const [searchTerm, setSearchTerm] = useState('');
//   const [statusFilter, setStatusFilter] = useState<StatusFilter>('pending');
//   const [selectedStaffId, setSelectedStaffId] = useState('');
//   const [showCreateModal, setShowCreateModal] = useState(false);

//   const [page, setPage] = useState(1);
//   const [limit] = useState(8);

//   const { data: staffData } = useStaffList(
//     { limit: 100 },
//     branchReady ? selectedBranchId : undefined,
//   );

//   const staffMembers = staffData?.staff || [];

//   const currentStaffProfileId = useMemo(() => {
//     const currentUserId = user?._id;
//     if (!currentUserId) return '';
//     const found = staffMembers.find((s: any) => getUserIdFromStaffMember(s) === currentUserId);
//     return found?._id || '';
//   }, [staffMembers, user?._id]);

//   const createStaffOptions = useMemo(() => {
//     if (isAdmin) return staffMembers;

//     if (isManager) {
//       return staffMembers.filter((s: any) => {
//         const role = (s?.role || (typeof s?.userId === 'object' ? s.userId?.role : '') || '').toLowerCase();
//         if (role === 'admin' || role === 'manager') return false;
//         if (s?._id === currentStaffProfileId) return false;
//         return true;
//       });
//     }

//     return [];
//   }, [staffMembers, isAdmin, isManager, currentStaffProfileId]);

//   const queryFilters = useMemo(() => {
//     if (isStaff) {
//       return {
//         staffProfileId: currentStaffProfileId || undefined,
//         page,
//         limit,
//       };
//     }

//     return {
//       status: statusFilter || undefined,
//       staffProfileId: selectedStaffId || undefined,
//       page,
//       limit,
//     };
//   }, [isStaff, currentStaffProfileId, statusFilter, selectedStaffId, page, limit]);

//   const { data: leaveData, isLoading, isError, error } = useLeaveList(queryFilters);

//   const createLeave = useCreateLeave();
//   const approveLeave = useApproveLeave();
//   const rejectLeave = useRejectLeave();
//   const cancelLeave = useCancelLeave();

//   const leaves = leaveData?.leaves || [];
//   const pagination = leaveData?.pagination || {
//     total: 0,
//     page: 1,
//     limit,
//     pages: 0,
//   };

//   const visibleLeaves = useMemo(() => {
//     let list = [...leaves];

//     if (isManager) {
//       list = list.filter((item) => {
//         const itemStaff = getStaffObject(item);
//         const itemUserId = itemStaff && typeof itemStaff.userId === 'object' ? itemStaff.userId._id : '';
//         const itemRole = staffRole(item).toLowerCase();

//         if (itemStaff?._id === currentStaffProfileId) return false;
//         if (itemUserId && user?._id && itemUserId === user._id) return false;
//         if (itemRole === 'manager' && itemUserId === user?._id) return false;
//         return true;
//       });
//     }

//     const q = searchTerm.toLowerCase();
//     return list.filter((item) => {
//       const name = staffLabel(item).toLowerCase();
//       const type = item.leaveType.toLowerCase();
//       const reason = (item.reason || '').toLowerCase();
//       return name.includes(q) || type.includes(q) || reason.includes(q);
//     });
//   }, [leaves, isManager, currentStaffProfileId, user?._id, searchTerm]);

//   const handleCreateLeave = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     const fd = new FormData(e.currentTarget);

//     const payload = {
//       staffProfileId: String(fd.get('staffProfileId') || '') || undefined,
//       leaveType: String(fd.get('leaveType') || 'casual') as LeaveType,
//       dateFrom: String(fd.get('dateFrom') || ''),
//       dateTo: String(fd.get('dateTo') || ''),
//       reason: String(fd.get('reason') || '').trim(),
//       isPaid: fd.get('isPaid') === 'on',
//     };

//     if (!payload.dateFrom || !payload.dateTo || !payload.reason) {
//       toast.error('Please fill all required fields');
//       return;
//     }

//     await createLeave.mutateAsync(payload);
//     setShowCreateModal(false);
//     e.currentTarget.reset();
//     setPage(1);
//   };

//   const handleApprove = async (id: string) => {
//     await approveLeave.mutateAsync({ id, input: { isPaid: true } });
//   };

//   const handleReject = async (id: string) => {
//     const reason = window.prompt('Rejection reason?');
//     if (!reason) return;
//     await rejectLeave.mutateAsync({ id, input: { rejectionReason: reason } });
//   };

//   const handleCancel = async (id: string) => {
//     const ok = window.confirm('Cancel this leave request?');
//     if (!ok) return;
//     await cancelLeave.mutateAsync(id);
//   };

//   const canGoPrev = page > 1;
//   const canGoNext = page < pagination.pages;

//   return (
//     <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//         <div>
//           <h1 className="text-3xl font-black text-white tracking-tight">Leave Management</h1>
//           <p className="text-gray-400 font-medium mt-1">
//             Paid and unpaid leave with branch-safe approvals for payroll later.
//           </p>
//         </div>

//         {canManageLeave && (
//           <button
//             onClick={() => setShowCreateModal(true)}
//             disabled={!branchReady}
//             className="flex items-center px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl shadow-xl shadow-indigo-500/20 transition-all font-black text-sm uppercase tracking-widest"
//           >
//             <Plus className="w-5 h-5 mr-2" />
//             New Leave
//           </button>
//         )}
//       </div>

//       {!branchReady && (
//         <GlassCard className="p-4 border border-amber-400/20 bg-amber-400/10 text-amber-200">
//           Select one branch first.
//         </GlassCard>
//       )}

//       {canManageLeave && (
//         <GlassCard className="p-4 flex flex-col gap-4">
//           <div className="flex flex-col md:flex-row gap-4">
//             <div className="flex-1 relative">
//               <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
//               <input
//                 type="text"
//                 placeholder="Search by staff, type, reason..."
//                 value={searchTerm}
//                 onChange={(e) => {
//                   setSearchTerm(e.target.value);
//                   setPage(1);
//                 }}
//                 className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500/50 transition-all"
//               />
//             </div>

//             <div className="flex items-center gap-2">
//               <Filter className="w-4 h-4 text-gray-500" />
//               <select
//                 value={statusFilter}
//                 onChange={(e) => {
//                   setStatusFilter(e.target.value as StatusFilter);
//                   setPage(1);
//                 }}
//                 className="px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
//               >
//                 <option value="">All Status</option>
//                 <option value="pending">Pending</option>
//                 <option value="approved">Approved</option>
//                 <option value="rejected">Rejected</option>
//                 <option value="cancelled">Cancelled</option>
//               </select>
//             </div>

//             {!isStaff && (
//               <select
//                 value={selectedStaffId}
//                 onChange={(e) => {
//                   setSelectedStaffId(e.target.value);
//                   setPage(1);
//                 }}
//                 className="px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
//               >
//                 <option value="">All Staff</option>
//                 {staffMembers.map((s: any) => (
//                   <option key={s._id} value={s._id}>
//                     {s.name || s.userId?.name || 'Unknown'} ({s.userId?.role || s.role || 'other'})
//                   </option>
//                 ))}
//               </select>
//             )}
//           </div>
//         </GlassCard>
//       )}

//       <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//         <GlassCard className="p-5">
//           <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total</p>
//           <p className="text-2xl font-black text-white mt-1">{pagination.total}</p>
//         </GlassCard>
//         <GlassCard className="p-5">
//           <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Paid</p>
//           <p className="text-2xl font-black text-white mt-1">
//             {visibleLeaves.filter((l) => l.isPaid).length}
//           </p>
//         </GlassCard>
//         <GlassCard className="p-5">
//           <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Unpaid</p>
//           <p className="text-2xl font-black text-white mt-1">
//             {visibleLeaves.filter((l) => !l.isPaid).length}
//           </p>
//         </GlassCard>
//         <GlassCard className="p-5">
//           <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Pending</p>
//           <p className="text-2xl font-black text-white mt-1">
//             {visibleLeaves.filter((l) => l.status === 'pending').length}
//           </p>
//         </GlassCard>
//       </div>

//       {isError && (
//         <GlassCard className="p-4 border border-rose-400/20 bg-rose-400/10 text-rose-200">
//           {(error as any)?.response?.data?.message || 'Failed to load leave requests.'}
//         </GlassCard>
//       )}

//       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//         {isLoading ? (
//           [...Array(4)].map((_, i) => (
//             <div key={i} className="h-52 rounded-3xl bg-white/5 animate-pulse" />
//           ))
//         ) : visibleLeaves.length === 0 ? (
//           <div className="col-span-full py-16 text-center rounded-3xl border border-white/10 bg-white/5">
//             <FileText className="w-12 h-12 text-gray-600 mx-auto mb-4" />
//             <p className="text-gray-400 font-semibold">No leave requests found</p>
//           </div>
//         ) : (
//           visibleLeaves.map((leave) => {
//             const canAct = canManageLeave && leave.status === 'pending';
//             const canCancel = isStaff && leave.status === 'pending';

//             return (
//               <GlassCard key={leave._id} className="p-6 space-y-4">
//                 <div className="flex items-start justify-between gap-4">
//                   <div>
//                     <h3 className="text-lg font-bold text-white">{staffLabel(leave)}</h3>
//                     <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">
//                       {leave.leaveType} • {leave.isPaid ? 'Paid' : 'Unpaid'}
//                     </p>
//                   </div>

//                   <span
//                     className={`px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider ${
//                       leave.status === 'approved'
//                         ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
//                         : leave.status === 'rejected'
//                           ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
//                           : leave.status === 'cancelled'
//                             ? 'bg-gray-500/10 text-gray-400 border border-gray-500/20'
//                             : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
//                     }`}
//                   >
//                     {leave.status}
//                   </span>
//                 </div>

//                 <div className="grid grid-cols-2 gap-3 text-sm">
//                   <div className="space-y-1">
//                     <p className="text-gray-500 text-xs uppercase tracking-widest">From</p>
//                     <p className="text-white font-medium">{fmtDate(leave.dateFrom)}</p>
//                   </div>
//                   <div className="space-y-1">
//                     <p className="text-gray-500 text-xs uppercase tracking-widest">To</p>
//                     <p className="text-white font-medium">{fmtDate(leave.dateTo)}</p>
//                   </div>
//                   <div className="space-y-1">
//                     <p className="text-gray-500 text-xs uppercase tracking-widest">Days</p>
//                     <p className="text-white font-medium">{leave.totalDays}</p>
//                   </div>
//                   <div className="space-y-1">
//                     <p className="text-gray-500 text-xs uppercase tracking-widest">Reviewed</p>
//                     <p className="text-white font-medium">{leave.reviewedAt ? fmtDate(leave.reviewedAt) : '—'}</p>
//                   </div>
//                 </div>

//                 <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
//                   <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Reason</p>
//                   <p className="text-sm text-gray-300">{leave.reason}</p>
//                 </div>

//                 {leave.rejectionReason && (
//                   <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20">
//                     <p className="text-xs text-rose-300 uppercase tracking-widest mb-1">Rejection Reason</p>
//                     <p className="text-sm text-rose-200">{leave.rejectionReason}</p>
//                   </div>
//                 )}

//                 <div className="flex items-center gap-2 pt-2">
//                   {canAct && (
//                     <>
//                       <button
//                         onClick={() => handleApprove(leave._id)}
//                         className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-white text-sm font-bold"
//                       >
//                         <Check className="w-4 h-4" />
//                         Approve
//                       </button>
//                       <button
//                         onClick={() => handleReject(leave._id)}
//                         className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white text-sm font-bold"
//                       >
//                         <XCircle className="w-4 h-4" />
//                         Reject
//                       </button>
//                     </>
//                   )}

//                   {canCancel && (
//                     <button
//                       onClick={() => handleCancel(leave._id)}
//                       className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 text-gray-300 hover:bg-white/10 text-sm font-bold"
//                     >
//                       <Clock3 className="w-4 h-4" />
//                       Cancel
//                     </button>
//                   )}
//                 </div>
//               </GlassCard>
//             );
//           })
//         )}
//       </div>

//       {!isLoading && pagination.pages > 1 && (
//         <GlassCard className="p-4 flex flex-col md:flex-row items-center justify-between gap-3">
//           <p className="text-sm text-gray-400">
//             Showing page <span className="text-white font-bold">{pagination.page}</span> of{' '}
//             <span className="text-white font-bold">{pagination.pages}</span> ·{' '}
//             <span className="text-white font-bold">{pagination.total}</span> total
//           </p>

//           <div className="flex items-center gap-2">
//             <button
//               onClick={() => canGoPrev && setPage((p) => Math.max(1, p - 1))}
//               disabled={!canGoPrev}
//               className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:text-white flex items-center gap-2"
//             >
//               <ChevronLeft className="w-4 h-4" />
//               Prev
//             </button>

//             <div className="px-4 py-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 font-bold">
//               {page}
//             </div>

//             <button
//               onClick={() => canGoNext && setPage((p) => p + 1)}
//               disabled={!canGoNext}
//               className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:text-white flex items-center gap-2"
//             >
//               Next
//               <ChevronRight className="w-4 h-4" />
//             </button>
//           </div>
//         </GlassCard>
//       )}

//       {showCreateModal && canManageLeave && (
//         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
//           <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowCreateModal(false)} />
//           <GlassCard className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto p-8 border border-white/10 shadow-2xl">
//             <div className="flex justify-between items-center mb-6">
//               <h2 className="text-2xl font-black text-white">Create Leave Request</h2>
//               <button onClick={() => setShowCreateModal(false)} className="p-2 text-gray-500 hover:text-white">
//                 <X className="w-6 h-6" />
//               </button>
//             </div>

//             <form onSubmit={handleCreateLeave} className="space-y-5">
//               <div className="space-y-2">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Staff</label>
//                 <select
//                   name="staffProfileId"
//                   required
//                   className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
//                 >
//                   <option value="">Choose staff...</option>
//                   {createStaffOptions.map((s: any) => (
//                     <option key={s._id} value={s._id}>
//                       {s.name || s.userId?.name || 'Unknown'} ({s.userId?.role || s.role || 'other'})
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//                 <div className="space-y-2">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Leave Type</label>
//                   <select
//                     name="leaveType"
//                     defaultValue="casual"
//                     className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
//                   >
//                     {LEAVE_TYPES.map((type) => (
//                       <option key={type} value={type}>
//                         {type}
//                       </option>
//                     ))}
//                   </select>
//                 </div>

//                 <div className="space-y-2">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Payment</label>
//                   <label className="flex items-center gap-3 px-4 py-3 bg-white/5 border border-white/10 rounded-xl">
//                     <input type="checkbox" name="isPaid" defaultChecked className="w-4 h-4 accent-indigo-500" />
//                     <span className="text-sm text-white">Paid leave</span>
//                   </label>
//                 </div>

//                 <div className="space-y-2">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">From</label>
//                   <input
//                     name="dateFrom"
//                     type="date"
//                     required
//                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                   />
//                 </div>

//                 <div className="space-y-2">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">To</label>
//                   <input
//                     name="dateTo"
//                     type="date"
//                     required
//                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                   />
//                 </div>
//               </div>

//               <div className="space-y-2">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Reason</label>
//                 <textarea
//                   name="reason"
//                   rows={4}
//                   required
//                   className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                   placeholder="Write leave reason..."
//                 />
//               </div>

//               <button
//                 type="submit"
//                 disabled={createLeave.isPending}
//                 className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-black text-lg shadow-xl flex items-center justify-center gap-2"
//               >
//                 {createLeave.isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : 'SUBMIT LEAVE'}
//               </button>
//             </form>
//           </GlassCard>
//         </div>
//       )}
//     </div>
//   );
// };



// frontend/src/pages/LeaveManagementView.tsx
import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Loader2,
  Search,
  X,
  Check,
  XCircle,
  FileText,
  Clock3,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import { useAuth } from '../context/AuthContext';
import { useBranch } from '../context/BranchContext';
import { useStaffList } from '../hooks/staff';
import {
  useLeaveList,
  useCreateLeave,
  useApproveLeave,
  useRejectLeave,
  useCancelLeave,
} from '../hooks/leave';
import { LeaveRequest, LeaveType, LeaveStaffLite } from '../services/leaveService';
import toast from 'react-hot-toast';

const LEAVE_TYPES: LeaveType[] = [
  'annual',
  'sick',
  'casual',
  'unpaid',
  'emergency',
  'maternity',
  'paternity',
];

const PAGE_SIZE = 12;

function fmtDate(value?: string) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-PK', {
    timeZone: 'Asia/Karachi',
    dateStyle: 'medium',
  }).format(d);
}

function getStaffObject(item: LeaveRequest): LeaveStaffLite | null {
  return typeof item.staffProfileId === 'object' ? item.staffProfileId : null;
}

function getStaffUser(item: LeaveRequest) {
  const staff = getStaffObject(item);
  return staff && typeof staff.userId === 'object' ? staff.userId : null;
}

function staffLabel(item: LeaveRequest) {
  const staff = getStaffObject(item);
  const user = getStaffUser(item);
  return user?.name || staff?.name || 'Unknown';
}

function getUserIdFromStaffMember(staff: any): string {
  const user = staff?.userId;
  if (user && typeof user === 'object') return user._id || '';
  if (typeof user === 'string') return user;
  return '';
}

export const LeaveManagementView = () => {
  const { user } = useAuth();
  const { selectedBranchId } = useBranch();
  const branchReady = !!selectedBranchId && selectedBranchId !== 'all';

  const isAdmin = user?.role === 'admin';
  const isManager = user?.role === 'manager';
  const isStaff = !isAdmin && !isManager;
  const canManageLeave = isAdmin || isManager;

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'pending' | 'approved' | 'rejected' | ''>('pending');
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [page, setPage] = useState(1);

  const { data: staffData } = useStaffList(
    { limit: 100 },
    branchReady ? selectedBranchId : undefined,
  );

  const staffMembers = staffData?.staff || [];

  const currentStaffProfileId = useMemo(() => {
    const currentUserId = user?._id;
    if (!currentUserId) return '';
    const found = staffMembers.find((s: any) => getUserIdFromStaffMember(s) === currentUserId);
    return found?._id || '';
  }, [staffMembers, user?._id]);

  const createStaffOptions = useMemo(() => {
    if (isAdmin) return staffMembers;
    if (isManager) {
      return staffMembers.filter((s: any) => {
        const role = (s?.role || (typeof s?.userId === 'object' ? s.userId?.role : '') || '').toLowerCase();
        if (role === 'admin' || role === 'manager') return false;
        if (s?._id === currentStaffProfileId) return false;
        return true;
      });
    }
    return [];
  }, [staffMembers, isAdmin, isManager, currentStaffProfileId]);

  useEffect(() => {
    setPage(1);
  }, [selectedBranchId, statusFilter, selectedStaffId, searchTerm]);

  const queryFilters = useMemo(() => {
    if (isStaff) {
      return {
        staffProfileId: currentStaffProfileId || undefined,
        page,
        limit: PAGE_SIZE,
      };
    }

    return {
      status: statusFilter || undefined,
      staffProfileId: selectedStaffId || undefined,
      page,
      limit: PAGE_SIZE,
    };
  }, [isStaff, currentStaffProfileId, statusFilter, selectedStaffId, page]);

  const { data: leaveData, isLoading } = useLeaveList(queryFilters);

  const createLeave = useCreateLeave();
  const approveLeave = useApproveLeave();
  const rejectLeave = useRejectLeave();
  const cancelLeave = useCancelLeave();

  const leaves = leaveData?.leaves || [];
  const pagination = leaveData?.pagination || { total: 0, page: 1, limit: PAGE_SIZE, pages: 0 };

  const visibleLeaves = useMemo(() => {
    let list = [...leaves];

    if (isManager) {
      list = list.filter((item) => {
        const itemStaff = getStaffObject(item);
        const itemUserId = itemStaff && typeof itemStaff.userId === 'object' ? itemStaff.userId._id : '';
        const itemRole = (getStaffUser(item)?.role || '').toLowerCase();

        if (itemStaff?._id === currentStaffProfileId) return false;
        if (itemUserId && user?._id && itemUserId === user._id) return false;
        if (itemRole === 'manager' && itemUserId === user?._id) return false;
        return true;
      });
    }

    const q = searchTerm.toLowerCase();
    return list.filter((item) => {
      const name = staffLabel(item).toLowerCase();
      const type = item.leaveType.toLowerCase();
      const reason = (item.reason || '').toLowerCase();
      return name.includes(q) || type.includes(q) || reason.includes(q);
    });
  }, [leaves, isManager, currentStaffProfileId, user?._id, searchTerm]);

  const handleCreateLeave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);

    const payload = {
      staffProfileId: String(fd.get('staffProfileId') || '') || undefined,
      leaveType: String(fd.get('leaveType') || 'casual') as LeaveType,
      dateFrom: String(fd.get('dateFrom') || ''),
      dateTo: String(fd.get('dateTo') || ''),
      reason: String(fd.get('reason') || '').trim(),
      isPaid: fd.get('isPaid') === 'on',
    };

    if (!payload.dateFrom || !payload.dateTo || !payload.reason) {
      toast.error('Please fill all required fields');
      return;
    }

    await createLeave.mutateAsync(payload);
    setShowCreateModal(false);
    form.reset();
  };

  const handleApprove = async (id: string) => {
    await approveLeave.mutateAsync({ id, input: { isPaid: true } });
  };

  const handleReject = async (id: string) => {
    const reason = window.prompt('Rejection reason?');
    if (!reason) return;
    await rejectLeave.mutateAsync({ id, input: { rejectionReason: reason } });
  };

  const handleCancel = async (id: string) => {
    const ok = window.confirm('Cancel this leave request?');
    if (!ok) return;
    await cancelLeave.mutateAsync(id);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Leave Management</h1>
          <p className="text-gray-400 font-medium mt-1">
            Paid and unpaid leave with branch-safe approvals for payroll later.
          </p>
        </div>

        {canManageLeave && (
          <button
            onClick={() => setShowCreateModal(true)}
            disabled={!branchReady}
            className="flex items-center px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl shadow-xl shadow-indigo-500/20 transition-all font-black text-sm uppercase tracking-widest"
          >
            <Plus className="w-5 h-5 mr-2" />
            New Leave
          </button>
        )}
      </div>

      {!branchReady && (
        <GlassCard className="p-4 border border-amber-400/20 bg-amber-400/10 text-amber-200">
          Select one branch first.
        </GlassCard>
      )}

      {canManageLeave && (
        <GlassCard className="p-4 flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              type="text"
              placeholder="Search by staff, type, reason..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500/50 transition-all"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
          >
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>

          {!isStaff && (
            <select
              value={selectedStaffId}
              onChange={(e) => setSelectedStaffId(e.target.value)}
              className="px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
            >
              <option value="">All Staff</option>
              {staffMembers.map((s: any) => (
                <option key={s._id} value={s._id}>
                  {s.name || s.userId?.name || 'Unknown'} ({s.userId?.role || s.role || 'other'})
                </option>
              ))}
            </select>
          )}
        </GlassCard>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <GlassCard className="p-5">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total</p>
          <p className="text-2xl font-black text-white mt-1">{pagination.total}</p>
        </GlassCard>
        <GlassCard className="p-5">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Paid</p>
          <p className="text-2xl font-black text-white mt-1">
            {visibleLeaves.filter((l) => l.isPaid).length}
          </p>
        </GlassCard>
        <GlassCard className="p-5">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Unpaid</p>
          <p className="text-2xl font-black text-white mt-1">
            {visibleLeaves.filter((l) => !l.isPaid).length}
          </p>
        </GlassCard>
        <GlassCard className="p-5">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Pending</p>
          <p className="text-2xl font-black text-white mt-1">
            {visibleLeaves.filter((l) => l.status === 'pending').length}
          </p>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {isLoading ? (
          [...Array(4)].map((_, i) => (
            <div key={i} className="h-52 rounded-3xl bg-white/5 animate-pulse" />
          ))
        ) : visibleLeaves.length === 0 ? (
          <div className="col-span-full py-16 text-center rounded-3xl border border-white/10 bg-white/5">
            <FileText className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 font-semibold">No leave requests found</p>
          </div>
        ) : (
          visibleLeaves.map((leave) => {
            const canAct = canManageLeave && leave.status === 'pending';
            const canCancel = isStaff && leave.status === 'pending';

            return (
              <GlassCard key={leave._id} className="p-6 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-white">{staffLabel(leave)}</h3>
                    <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">
                      {leave.leaveType} • {leave.isPaid ? 'Paid' : 'Unpaid'}
                    </p>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider ${
                      leave.status === 'approved'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : leave.status === 'rejected'
                          ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          : leave.status === 'cancelled'
                            ? 'bg-gray-500/10 text-gray-400 border border-gray-500/20'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}
                  >
                    {leave.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="space-y-1">
                    <p className="text-gray-500 text-xs uppercase tracking-widest">From</p>
                    <p className="text-white font-medium">{fmtDate(leave.dateFrom)}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-gray-500 text-xs uppercase tracking-widest">To</p>
                    <p className="text-white font-medium">{fmtDate(leave.dateTo)}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-gray-500 text-xs uppercase tracking-widest">Days</p>
                    <p className="text-white font-medium">{leave.totalDays}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-gray-500 text-xs uppercase tracking-widest">Reviewed</p>
                    <p className="text-white font-medium">{leave.reviewedAt ? fmtDate(leave.reviewedAt) : '—'}</p>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                  <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Reason</p>
                  <p className="text-sm text-gray-300">{leave.reason}</p>
                </div>

                {leave.rejectionReason && (
                  <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20">
                    <p className="text-xs text-rose-300 uppercase tracking-widest mb-1">Rejection Reason</p>
                    <p className="text-sm text-rose-200">{leave.rejectionReason}</p>
                  </div>
                )}

                <div className="flex items-center gap-2 pt-2">
                  {canAct && (
                    <>
                      <button
                        onClick={() => handleApprove(leave._id)}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-white text-sm font-bold"
                      >
                        <Check className="w-4 h-4" />
                        Approve
                      </button>
                      <button
                        onClick={() => handleReject(leave._id)}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white text-sm font-bold"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </button>
                    </>
                  )}

                  {canCancel && (
                    <button
                      onClick={() => handleCancel(leave._id)}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 text-gray-300 hover:bg-white/10 text-sm font-bold"
                    >
                      <Clock3 className="w-4 h-4" />
                      Cancel
                    </button>
                  )}
                </div>
              </GlassCard>
            );
          })
        )}
      </div>

      {pagination.pages > 1 && (
        <div className="flex items-center justify-between gap-3">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white disabled:opacity-50"
          >
            <span className="inline-flex items-center gap-2">
              <ChevronLeft className="w-4 h-4" />
              Previous
            </span>
          </button>

          <div className="text-sm text-gray-400">
            Page {pagination.page} of {pagination.pages}
          </div>

          <button
            onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
            disabled={page >= pagination.pages}
            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white disabled:opacity-50"
          >
            <span className="inline-flex items-center gap-2">
              Next
              <ChevronRight className="w-4 h-4" />
            </span>
          </button>
        </div>
      )}

      {showCreateModal && canManageLeave && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowCreateModal(false)} />
          <GlassCard className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto p-8 border border-white/10 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black text-white">Create Leave Request</h2>
              <button onClick={() => setShowCreateModal(false)} className="p-2 text-gray-500 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleCreateLeave} className="space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Staff</label>
                <select
                  name="staffProfileId"
                  required
                  className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
                >
                  <option value="">Choose staff...</option>
                  {createStaffOptions.map((s: any) => (
                    <option key={s._id} value={s._id}>
                      {s.name || s.userId?.name || 'Unknown'} ({s.userId?.role || s.role || 'other'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Leave Type</label>
                  <select
                    name="leaveType"
                    defaultValue="casual"
                    className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
                  >
                    {LEAVE_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Payment</label>
                  <label className="flex items-center gap-3 px-4 py-3 bg-white/5 border border-white/10 rounded-xl">
                    <input type="checkbox" name="isPaid" defaultChecked className="w-4 h-4 accent-indigo-500" />
                    <span className="text-sm text-white">Paid leave</span>
                  </label>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">From</label>
                  <input
                    name="dateFrom"
                    type="date"
                    required
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">To</label>
                  <input
                    name="dateTo"
                    type="date"
                    required
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Reason</label>
                <textarea
                  name="reason"
                  rows={4}
                  required
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                  placeholder="Write leave reason..."
                />
              </div>

              <button
                type="submit"
                disabled={createLeave.isPending}
                className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-black text-lg shadow-xl flex items-center justify-center gap-2"
              >
                {createLeave.isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : 'SUBMIT LEAVE'}
              </button>
            </form>
          </GlassCard>
        </div>
      )}
    </div>
  );
};