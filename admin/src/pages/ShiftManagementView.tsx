// import React, { useState, useEffect } from 'react';
// import {
//   Clock, Plus, Users, Calendar, Search, Filter, X, Loader2,
//   ChevronLeft, ChevronRight, Sun, Moon, Sunrise, AlertTriangle
// } from 'lucide-react';
// import { GlassCard } from '../components/ui/Cards';
// import { useBranch } from '../context/BranchContext';
// import { usePermission } from '../hooks/usePermission';
// import api from '../config/api';

// // ─── Types ──────────────────────────────────────────────────
// interface Shift {
//   _id: string;
//   name: string;
//   startTime: string;
//   endTime: string;
//   branchId: string;
//   daysOfWeek: number[];
//   isActive: boolean;
//   createdAt: string;
// }

// interface ShiftAssignment {
//   _id: string;
//   shiftId: string | Shift;
//   staffId: string | { _id: string; name: string; email: string };
//   date: string;
//   status: 'scheduled' | 'completed' | 'absent' | 'late';
// }

// // ─── Component ──────────────────────────────────────────────
// export const ShiftManagementView = () => {
//   const { selectedBranchId } = useBranch();
//   const { hasPermission } = usePermission();

//   // State
//   const [shifts, setShifts] = useState<Shift[]>([]);
//   const [assignments, setAssignments] = useState<ShiftAssignment[]>([]);
//   const [isLoading, setIsLoading] = useState(true);
//   const [showCreateModal, setShowCreateModal] = useState(false);
//   const [showAssignModal, setShowAssignModal] = useState(false);
//   const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
//   const [searchTerm, setSearchTerm] = useState('');
//   const [error, setError] = useState('');
//   const [creating, setCreating] = useState(false);
//   const [assigning, setAssigning] = useState(false);
//   const [staffList, setStaffList] = useState<any[]>([]);

//   // Days of week labels
//   const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

//   // Fetch shifts
//   const fetchShifts = async () => {
//     setIsLoading(true);
//     try {
//       const params: Record<string, string> = {};
//       if (selectedBranchId && selectedBranchId !== 'all') params.branchId = selectedBranchId;
//       if (selectedDate) params.date = selectedDate;
//       const { data } = await api.get('/shifts', { params });
//       setShifts(data.data || []);
//     } catch (err: any) {
//       console.error('Failed to fetch shifts', err);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchShifts();
//   }, [selectedBranchId, selectedDate]);

//   // Fetch staff for assignment modal
//   // const fetchStaff = async () => {
//   //   try {
//   //     const { data } = await api.get('/users', { params: { role: 'kitchen,waiter,delivery' } });
//   //     setStaffList(data.data?.users || []);
//   //   } catch (err) {
//   //     console.error('Failed to fetch staff');
//   //   }
//   // };

//   const fetchStaff = async () => {
//   try {
//     const { data } = await api.get('/staff');

//     console.log("STAFF RESPONSE:", data);

//     setStaffList(
//       Array.isArray(data.data)
//         ? data.data
//         : data.data?.staff || data.data?.users || []
//     );

//   } catch (err) {
//     console.error('Failed to fetch staff', err);
//     setStaffList([]);
//   }
// };

//   // Create shift
//   const handleCreateShift = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     setCreating(true);
//     setError('');
//     const fd = new FormData(e.currentTarget);

//     const daysStr = fd.get('daysOfWeek') as string;
//     const daysOfWeek = daysStr ? daysStr.split(',').map(Number) : [1, 2, 3, 4, 5];

//    const payload = {
//   name: fd.get('name'),
//   shiftType: "custom",
//   startTime: fd.get('startTime'),
//   endTime: fd.get('endTime'),
//   breakMinutes: 30,
//   workingDays: daysOfWeek,
//   maxStaff: 10,
//   branchId: selectedBranchId !== 'all' ? selectedBranchId : undefined,
// };

//     try {
//       await api.post('/shifts', payload);
//       setShowCreateModal(false);
//       fetchShifts();
//     } catch (err: any) {
//       setError(err.response?.data?.message || 'Failed to create shift');
//     } finally {
//       setCreating(false);
//     }
//   };

//   // Assign shift
//   const handleAssignShift = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     setAssigning(true);
//     setError('');
//     const fd = new FormData(e.currentTarget);
//  const payload = {
//   shiftId: fd.get('shiftId'),
//   staffProfileId: fd.get('staffId'),
//   effectiveFrom: new Date(
//     fd.get('date') as string
//   ).toISOString(),
// };

//     try {
//       await api.post('/shifts/assign', payload);
//       setShowAssignModal(false);
//       fetchShifts();
//     } catch (err: any) {
//       setError(err.response?.data?.message || 'Failed to assign shift');
//     } finally {
//       setAssigning(false);
//     }
//   };

//   // Navigate dates
//   const navigateDate = (days: number) => {
//     const d = new Date(selectedDate);
//     d.setDate(d.getDate() + days);
//     setSelectedDate(d.toISOString().slice(0, 10));
//   };

//   // Get shift time icon
//   const getShiftIcon = (startTime: string) => {
//     const hour = parseInt(startTime.split(':')[0], 10);
//     if (hour >= 6 && hour < 12) return <Sunrise className="w-4 h-4 text-amber-400" />;
//     if (hour >= 12 && hour < 18) return <Sun className="w-4 h-4 text-yellow-400" />;
//     return <Moon className="w-4 h-4 text-indigo-400" />;
//   };

//   // const filteredShifts = shifts.filter(s =>
//   //   s.name.toLowerCase().includes(searchTerm.toLowerCase())
//   // );

//   const filteredShifts = Array.isArray(shifts)
//   ? shifts.filter(s => s?.name?.toLowerCase().includes(searchTerm.toLowerCase()))
//   : [];

//   return (
//     <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
//       {/* Header */}
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//         <div>
//           <h1 className="text-3xl font-black text-white tracking-tight">
//             Shift Management
//           </h1>
//           <p className="text-gray-400 font-medium mt-1">
//             Schedule and manage staff shifts across your operations.
//           </p>
//         </div>
//         <div className="flex gap-3">
//           {hasPermission('shift.assign') && (
//             <button
//               onClick={() => { fetchStaff(); setShowAssignModal(true); }}
//               className="flex items-center px-5 py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-2xl transition-all font-bold text-sm"
//             >
//               <Users className="w-5 h-5 mr-2 text-indigo-400" />
//               Assign Staff
//             </button>
//           )}
//           {hasPermission('shift.create') && (
//             <button
//               onClick={() => setShowCreateModal(true)}
//               className="flex items-center px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white rounded-2xl shadow-xl shadow-indigo-500/20 transition-all font-black text-sm uppercase tracking-widest"
//             >
//               <Plus className="w-5 h-5 mr-2" />
//               New Shift
//             </button>
//           )}
//         </div>
//       </div>

//       {/* Date Navigator + Search */}
//       <GlassCard className="p-4 flex flex-col md:flex-row gap-4 items-center">
//         <div className="flex items-center gap-3">
//           <button onClick={() => navigateDate(-1)} className="p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-gray-400 hover:text-white transition-all">
//             <ChevronLeft className="w-5 h-5" />
//           </button>
//           <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl">
//             <Calendar className="w-4 h-4 text-indigo-400" />
//             <input
//               type="date"
//               value={selectedDate}
//               onChange={e => setSelectedDate(e.target.value)}
//               className="bg-transparent text-white text-sm outline-none"
//             />
//           </div>
//           <button onClick={() => navigateDate(1)} className="p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-gray-400 hover:text-white transition-all">
//             <ChevronRight className="w-5 h-5" />
//           </button>
//           <button onClick={() => setSelectedDate(new Date().toISOString().slice(0, 10))} className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-indigo-400 hover:text-white transition-colors">
//             Today
//           </button>
//         </div>

//         <div className="flex-1 relative">
//           <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
//           <input
//             type="text"
//             placeholder="Search shifts..."
//             value={searchTerm}
//             onChange={e => setSearchTerm(e.target.value)}
//             className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500/50 transition-all"
//           />
//         </div>
//       </GlassCard>

//       {/* Stats Cards */}
//       <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Shifts</p>
//               <p className="text-2xl font-black text-white mt-1">{shifts.length}</p>
//             </div>
//             <div className="p-3 rounded-xl bg-indigo-500/10">
//               <Clock className="w-6 h-6 text-indigo-400" />
//             </div>
//           </div>
//         </GlassCard>
//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Active Today</p>
//               {/* <p className="text-2xl font-black text-white mt-1">{shifts.filter(s => s.isActive).length}</p> */}
//               <p className="text-2xl font-black text-white mt-1">
//   {Array.isArray(shifts) ? shifts.filter(s => s.isActive).length : 0}
// </p>
//             </div>
//             <div className="p-3 rounded-xl bg-emerald-500/10">
//               <Sun className="w-6 h-6 text-emerald-400" />
//             </div>
//           </div>
//         </GlassCard>
//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Day of Week</p>
//               <p className="text-2xl font-black text-white mt-1">{dayLabels[new Date(selectedDate).getDay()]}</p>
//             </div>
//             <div className="p-3 rounded-xl bg-purple-500/10">
//               <Calendar className="w-6 h-6 text-purple-400" />
//             </div>
//           </div>
//         </GlassCard>
//       </div>

//       {/* Shifts Table */}
//       <GlassCard className="overflow-hidden">
//         <div className="px-6 py-4 border-b border-white/5">
//           <h2 className="text-lg font-bold text-white">Shift Schedule</h2>
//         </div>
//         <div className="overflow-x-auto">
//           <table className="w-full">
//             <thead>
//               <tr className="border-b border-white/5">
//                 <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Shift Name</th>
//                 <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Time</th>
//                 <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Days</th>
//                 <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
//                 <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Created</th>
//               </tr>
//             </thead>
//             <tbody>
//               {isLoading ? (
//                 [...Array(4)].map((_, i) => (
//                   <tr key={i} className="border-b border-white/5">
//                     {[...Array(5)].map((_, j) => (
//                       <td key={j} className="px-6 py-4"><div className="h-4 bg-white/5 rounded animate-pulse w-24" /></td>
//                     ))}
//                   </tr>
//                 ))
//               ) : filteredShifts.length === 0 ? (
//                 <tr>
//                   <td colSpan={5} className="px-6 py-16 text-center">
//                     <Clock className="w-12 h-12 text-gray-600 mx-auto mb-4" />
//                     <p className="text-gray-400 font-semibold">No shifts found</p>
//                     <p className="text-gray-600 text-sm mt-1">Create your first shift to start scheduling staff.</p>
//                   </td>
//                 </tr>
//               ) : (
//                 filteredShifts.map(shift => (
//                   <tr key={shift._id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
//                     <td className="px-6 py-4">
//                       <div className="flex items-center gap-3">
//                         {getShiftIcon(shift.startTime)}
//                         <span className="font-semibold text-white">{shift.name}</span>
//                       </div>
//                     </td>
//                     <td className="px-6 py-4">
//                       <span className="text-sm text-gray-300 font-mono">
//                         {shift.startTime} — {shift.endTime}
//                       </span>
//                     </td>
//                     <td className="px-6 py-4">
//                       <div className="flex gap-1">
//                         {dayLabels.map((day, idx) => (
//                           <span
//                             key={day}
//                             className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold ${
//                               shift.daysOfWeek?.includes(idx)
//                                 ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
//                                 : 'bg-white/5 text-gray-600 border border-white/5'
//                             }`}
//                           >
//                             {day[0]}
//                           </span>
//                         ))}
//                       </div>
//                     </td>
//                     <td className="px-6 py-4">
//                       <div className="flex items-center gap-2">
//                         <div className={`w-2 h-2 rounded-full ${shift.isActive ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-gray-600'}`} />
//                         <span className={`text-xs font-bold uppercase tracking-wider ${shift.isActive ? 'text-emerald-400' : 'text-gray-500'}`}>
//                           {shift.isActive ? 'Active' : 'Inactive'}
//                         </span>
//                       </div>
//                     </td>
//                     <td className="px-6 py-4 text-sm text-gray-500">
//                       {new Date(shift.createdAt).toLocaleDateString()}
//                     </td>
//                   </tr>
//                 ))
//               )}
//             </tbody>
//           </table>
//         </div>
//       </GlassCard>

//       {/* Create Shift Modal */}
//       {showCreateModal && (
//         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
//           <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowCreateModal(false)} />
//           <GlassCard className="relative w-full max-w-xl p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
//             <div className="flex justify-between items-center mb-8">
//               <h2 className="text-2xl font-black text-white">Create New Shift</h2>
//               <button onClick={() => setShowCreateModal(false)} className="p-2 text-gray-500 hover:text-white transition-colors">
//                 <X className="w-6 h-6" />
//               </button>
//             </div>

//             {error && (
//               <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400 text-sm">
//                 <AlertTriangle className="w-5 h-5 flex-shrink-0" />
//                 {error}
//               </div>
//             )}

//             <form onSubmit={handleCreateShift} className="space-y-6">
//               <div className="space-y-2">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Shift Name</label>
//                 <input name="name" required placeholder="e.g., Morning Shift" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500/50" />
//               </div>
//               <div className="grid grid-cols-2 gap-4">
//                 <div className="space-y-2">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Start Time</label>
//                   <input name="startTime" type="time" required className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50" />
//                 </div>
//                 <div className="space-y-2">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">End Time</label>
//                   <input name="endTime" type="time" required className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50" />
//                 </div>
//               </div>
//               <div className="space-y-2">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Days (comma-separated, 0=Sun...6=Sat)</label>
//                 <input name="daysOfWeek" defaultValue="1,2,3,4,5" placeholder="1,2,3,4,5" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500/50" />
//               </div>
//               <button
//                 type="submit"
//                 disabled={creating}
//                 className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-black text-lg shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-2"
//               >
//                 {creating ? <Loader2 className="w-6 h-6 animate-spin" /> : 'CREATE SHIFT'}
//               </button>
//             </form>
//           </GlassCard>
//         </div>
//       )}

//       {/* Assign Shift Modal */}
//       {showAssignModal && (
//         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
//           <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowAssignModal(false)} />
//           <GlassCard className="relative w-full max-w-xl p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
//             <div className="flex justify-between items-center mb-8">
//               <h2 className="text-2xl font-black text-white">Assign Staff to Shift</h2>
//               <button onClick={() => setShowAssignModal(false)} className="p-2 text-gray-500 hover:text-white transition-colors">
//                 <X className="w-6 h-6" />
//               </button>
//             </div>

//             {error && (
//               <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400 text-sm">
//                 <AlertTriangle className="w-5 h-5 flex-shrink-0" />
//                 {error}
//               </div>
//             )}

//             <form onSubmit={handleAssignShift} className="space-y-6">
//               <div className="space-y-2">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Select Shift</label>
//                 <select name="shiftId" required className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50">
//                   <option value="">Choose a shift...</option>
//                   {shifts.map(s => <option key={s._id} value={s._id}>{s.name} ({s.startTime}–{s.endTime})</option>)}
//                 </select>
//               </div>
//               <div className="space-y-2">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Select Staff Member</label>
//                 <select name="staffId" required className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50">
//                   <option value="">Choose a staff member...</option>
//                   {staffList.map(s => <option key={s._id} value={s._id}>{s.name} ({s.role})</option>)}
//                 </select>
//               </div>
//               <div className="space-y-2">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Date</label>
//                 <input name="date" type="date" required defaultValue={selectedDate} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50" />
//               </div>
//               <button
//                 type="submit"
//                 disabled={assigning}
//                 className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-black text-lg shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-2"
//               >
//                 {assigning ? <Loader2 className="w-6 h-6 animate-spin" /> : 'ASSIGN SHIFT'}
//               </button>
//             </form>
//           </GlassCard>
//         </div>
//       )}
//     </div>
//   );
// };



// import React, { useState, useEffect } from 'react';
// import {
//   Clock, Plus, Users, Calendar, Search, X, Loader2,
//   ChevronLeft, ChevronRight, Sun, Moon, Sunrise, AlertTriangle
// } from 'lucide-react';
// import { GlassCard } from '../components/ui/Cards';
// import { useBranch } from '../context/BranchContext';
// import { usePermission } from '../hooks/usePermission';
// import api from '../config/api';

// // ─── Types ──────────────────────────────────────────────────
// interface Shift {
//   _id: string;
//   name: string;
//   startTime: string;
//   endTime: string;
//   branchId: string;
//   daysOfWeek: number[];
//   workingDays:number[];
//   isActive: boolean;
//   createdAt: string;
// }

// interface ShiftAssignment {
//   _id: string;
//   shiftId: string | Shift;
//   staffId: string | { _id: string; name: string; email: string };
//   date: string;
//   status: 'scheduled' | 'completed' | 'absent' | 'late';
// }

// // ─── Component ──────────────────────────────────────────────
// export const ShiftManagementView = () => {
//   const { selectedBranchId } = useBranch();
//   const { hasPermission } = usePermission();

//   // State
//   const [shifts, setShifts] = useState<Shift[]>([]);
//   const [assignments, setAssignments] = useState<ShiftAssignment[]>([]);
//   const [isLoading, setIsLoading] = useState(true);
//   const [showCreateModal, setShowCreateModal] = useState(false);
//   const [showAssignModal, setShowAssignModal] = useState(false);
//   const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
//   const [searchTerm, setSearchTerm] = useState('');
//   const [error, setError] = useState('');
//   const [creating, setCreating] = useState(false);
//   const [assigning, setAssigning] = useState(false);
//   const [staffList, setStaffList] = useState<any[]>([]);

//   // Days of week labels
//   const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

//   // Fetch shifts
//   const fetchShifts = async () => {
//     setIsLoading(true);
//     try {
//       const params: Record<string, string> = {};
//       if (selectedBranchId && selectedBranchId !== 'all') params.branchId = selectedBranchId;
//       if (selectedDate) params.date = selectedDate;
      
//       const { data } = await api.get('/shifts', { params });
      
//       // FIX: Your API returns { success: true, message: "...", data: { data: [...], pagination: {...} } }
//       // This maps directly into your nested structure securely.
//       setShifts(data?.data?.data || []);
//     } catch (err: any) {
//       console.error('Failed to fetch shifts', err);
//       setShifts([]);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchShifts();
//   }, [selectedBranchId, selectedDate]);

//   // Fetch staff for assignment modal
//   const fetchStaff = async () => {
//     try {
//       const { data } = await api.get('/staff');
//       console.log("STAFF RESPONSE:", data);
//       setStaffList(
//         Array.isArray(data.data)
//           ? data.data
//           : data.data?.staff || data.data?.users || []
//       );
//     } catch (err) {
//       console.error('Failed to fetch staff', err);
//       setStaffList([]);
//     }
//   };

//   // Create shift
//   const handleCreateShift = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     setCreating(true);
//     setError('');
//     const fd = new FormData(e.currentTarget);

//     const daysStr = fd.get('daysOfWeek') as string;
//     const daysOfWeek = daysStr ? daysStr.split(',').map(Number) : [1, 2, 3, 4, 5];

//     const payload = {
//       name: fd.get('name'),
//       shiftType: "custom",
//       startTime: fd.get('startTime'),
//       endTime: fd.get('endTime'),
//       breakMinutes: 30,
//       workingDays: daysOfWeek,
//       maxStaff: 10,
//       branchId: selectedBranchId !== 'all' ? selectedBranchId : undefined,
//     };

//     try {
//       await api.post('/shifts', payload);
//       setShowCreateModal(false);
//       fetchShifts();
//     } catch (err: any) {
//       setError(err.response?.data?.message || 'Failed to create shift');
//     } finally {
//       setCreating(false);
//     }
//   };

//   // Assign shift
//   const handleAssignShift = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     setAssigning(true);
//     setError('');
//     const fd = new FormData(e.currentTarget);
//     const payload = {
//       shiftId: fd.get('shiftId'),
//       staffProfileId: fd.get('staffId'),
//       effectiveFrom: new Date(fd.get('date') as string).toISOString(),
//     };

//     try {
//       await api.post('/shifts/assign', payload);
//       setShowAssignModal(false);
//       fetchShifts();
//     } catch (err: any) {
//       setError(err.response?.data?.message || 'Failed to assign shift');
//     } finally {
//       setAssigning(false);
//     }
//   };

//   // Navigate dates
//   const navigateDate = (days: number) => {
//     const d = new Date(selectedDate);
//     d.setDate(d.getDate() + days);
//     setSelectedDate(d.toISOString().slice(0, 10));
//   };

//   // Get shift time icon
//   const getShiftIcon = (startTime: string) => {
//     if (!startTime) return <Sun className="w-4 h-4 text-yellow-400" />;
//     const hour = parseInt(startTime.split(':')[0], 10);
//     if (hour >= 6 && hour < 12) return <Sunrise className="w-4 h-4 text-amber-400" />;
//     if (hour >= 12 && hour < 18) return <Sun className="w-4 h-4 text-yellow-400" />;
//     return <Moon className="w-4 h-4 text-indigo-400" />;
//   };

//   // Filter out shifts securely
//   const filteredShifts = Array.isArray(shifts)
//     ? shifts.filter(s => s?.name?.toLowerCase().includes(searchTerm.toLowerCase()))
//     : [];

//   return (
//     <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
//       {/* Header */}
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//         <div>
//           <h1 className="text-3xl font-black text-white tracking-tight">
//             Shift Management
//           </h1>
//           <p className="text-gray-400 font-medium mt-1">
//             Schedule and manage staff shifts across your operations.
//           </p>
//         </div>
//         <div className="flex gap-3">
//           {hasPermission('shift.assign') && (
//             <button
//               onClick={() => { fetchStaff(); setShowAssignModal(true); }}
//               className="flex items-center px-5 py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-2xl transition-all font-bold text-sm"
//             >
//               <Users className="w-5 h-5 mr-2 text-indigo-400" />
//               Assign Staff
//             </button>
//           )}
//           {hasPermission('shift.create') && (
//             <button
//               onClick={() => setShowCreateModal(true)}
//               className="flex items-center px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white rounded-2xl shadow-xl shadow-indigo-500/20 transition-all font-black text-sm uppercase tracking-widest"
//             >
//               <Plus className="w-5 h-5 mr-2" />
//               New Shift
//             </button>
//           )}
//         </div>
//       </div>

//       {/* Date Navigator + Search */}
//       <GlassCard className="p-4 flex flex-col md:flex-row gap-4 items-center">
//         <div className="flex items-center gap-3">
//           <button onClick={() => navigateDate(-1)} className="p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-gray-400 hover:text-white transition-all">
//             <ChevronLeft className="w-5 h-5" />
//           </button>
//           <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl">
//             <Calendar className="w-4 h-4 text-indigo-400" />
//             <input
//               type="date"
//               value={selectedDate}
//               onChange={e => setSelectedDate(e.target.value)}
//               className="bg-transparent text-white text-sm outline-none"
//             />
//           </div>
//           <button onClick={() => navigateDate(1)} className="p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-gray-400 hover:text-white transition-all">
//             <ChevronRight className="w-5 h-5" />
//           </button>
//           <button onClick={() => setSelectedDate(new Date().toISOString().slice(0, 10))} className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-indigo-400 hover:text-white transition-colors">
//             Today
//           </button>
//         </div>

//         <div className="flex-1 relative">
//           <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
//           <input
//             type="text"
//             placeholder="Search shifts..."
//             value={searchTerm}
//             onChange={e => setSearchTerm(e.target.value)}
//             className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500/50 transition-all"
//           />
//         </div>
//       </GlassCard>

//       {/* Stats Cards */}
//       <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Shifts</p>
//               <p className="text-2xl font-black text-white mt-1">{filteredShifts.length}</p>
//             </div>
//             <div className="p-3 rounded-xl bg-indigo-500/10">
//               <Clock className="w-6 h-6 text-indigo-400" />
//             </div>
//           </div>
//         </GlassCard>
//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Active Today</p>
//               <p className="text-2xl font-black text-white mt-1">
//                 {filteredShifts.filter(s => s?.isActive).length}
//               </p>
//             </div>
//             <div className="p-3 rounded-xl bg-emerald-500/10">
//               <Sun className="w-6 h-6 text-emerald-400" />
//             </div>
//           </div>
//         </GlassCard>
//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Day of Week</p>
//               <p className="text-2xl font-black text-white mt-1">{dayLabels[new Date(selectedDate).getDay()]}</p>
//             </div>
//             <div className="p-3 rounded-xl bg-purple-500/10">
//               <Calendar className="w-6 h-6 text-purple-400" />
//             </div>
//           </div>
//         </GlassCard>
//       </div>

//       {/* Shifts Table */}
//       <GlassCard className="overflow-hidden">
//         <div className="px-6 py-4 border-b border-white/5">
//           <h2 className="text-lg font-bold text-white">Shift Schedule</h2>
//         </div>
//         <div className="overflow-x-auto">
//           <table className="w-full">
//             <thead>
//               <tr className="border-b border-white/5">
//                 <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Shift Name</th>
//                 <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Time</th>
//                 <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Days</th>
//                 <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
//                 <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Created</th>
//               </tr>
//             </thead>
//             <tbody>
//               {isLoading ? (
//                 [...Array(4)].map((_, i) => (
//                   <tr key={i} className="border-b border-white/5">
//                     {[...Array(5)].map((_, j) => (
//                       <td key={j} className="px-6 py-4"><div className="h-4 bg-white/5 rounded animate-pulse w-24" /></td>
//                     ))}
//                   </tr>
//                 ))
//               ) : filteredShifts.length === 0 ? (
//                 <tr>
//                   <td colSpan={5} className="px-6 py-16 text-center">
//                     <Clock className="w-12 h-12 text-gray-600 mx-auto mb-4" />
//                     <p className="text-gray-400 font-semibold">No shifts found</p>
//                     <p className="text-gray-600 text-sm mt-1">Create your first shift to start scheduling staff.</p>
//                   </td>
//                 </tr>
//               ) : (
//                 filteredShifts.map(shift => (
//                   <tr key={shift._id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
//                     <td className="px-6 py-4">
//                       <div className="flex items-center gap-3">
//                         {getShiftIcon(shift.startTime)}
//                         <span className="font-semibold text-white">{shift.name}</span>
//                       </div>
//                     </td>
//                     <td className="px-6 py-4">
//                       <span className="text-sm text-gray-300 font-mono">
//                         {shift.startTime} — {shift.endTime}
//                       </span>
//                     </td>
//                     <td className="px-6 py-4">
//                       <div className="flex gap-1">
//                         {dayLabels.map((day, idx) => (
//                           <span
//                             key={day}
//                             className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold ${
//                               shift.workingDays?.includes(idx) || shift.daysOfWeek?.includes(idx)
//                                 ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
//                                 : 'bg-white/5 text-gray-600 border border-white/5'
//                             }`}
//                           >
//                             {day[0]}
//                           </span>
//                         ))}
//                       </div>
//                     </td>
//                     <td className="px-6 py-4">
//                       <div className="flex items-center gap-2">
//                         <div className={`w-2 h-2 rounded-full ${shift.isActive ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-gray-600'}`} />
//                         <span className={`text-xs font-bold uppercase tracking-wider ${shift.isActive ? 'text-emerald-400' : 'text-gray-500'}`}>
//                           {shift.isActive ? 'Active' : 'Inactive'}
//                         </span>
//                       </div>
//                     </td>
//                     <td className="px-6 py-4 text-sm text-gray-500">
//                       {shift.createdAt ? new Date(shift.createdAt).toLocaleDateString() : 'N/A'}
//                     </td>
//                   </tr>
//                 ))
//               )}
//             </tbody>
//           </table>
//         </div>
//       </GlassCard>

//       {/* Create Shift Modal */}
//       {showCreateModal && (
//         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
//           <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowCreateModal(false)} />
//           <GlassCard className="relative w-full max-w-xl p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
//             <div className="flex justify-between items-center mb-8">
//               <h2 className="text-2xl font-black text-white">Create New Shift</h2>
//               <button onClick={() => setShowCreateModal(false)} className="p-2 text-gray-500 hover:text-white transition-colors">
//                 <X className="w-6 h-6" />
//               </button>
//             </div>

//             {error && (
//               <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400 text-sm">
//                 <AlertTriangle className="w-5 h-5 flex-shrink-0" />
//                 {error}
//               </div>
//             )}

//             <form onSubmit={handleCreateShift} className="space-y-6">
//               <div className="space-y-2">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Shift Name</label>
//                 <input name="name" required placeholder="e.g., Morning Shift" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500/50" />
//               </div>
//               <div className="grid grid-cols-2 gap-4">
//                 <div className="space-y-2">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Start Time</label>
//                   <input name="startTime" type="time" required className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50" />
//                 </div>
//                 <div className="space-y-2">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">End Time</label>
//                   <input name="endTime" type="time" required className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50" />
//                 </div>
//               </div>
//               <div className="space-y-2">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Days (comma-separated, 0=Sun...6=Sat)</label>
//                 <input name="daysOfWeek" defaultValue="1,2,3,4,5" placeholder="1,2,3,4,5" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500/50" />
//               </div>
//               <button
//                 type="submit"
//                 disabled={creating}
//                 className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-black text-lg shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-2"
//               >
//                 {creating ? <Loader2 className="w-6 h-6 animate-spin" /> : 'CREATE SHIFT'}
//               </button>
//             </form>
//           </GlassCard>
//         </div>
//       )}

//       {/* Assign Shift Modal */}
//       {showAssignModal && (
//         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
//           <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowAssignModal(false)} />
//           <GlassCard className="relative w-full max-w-xl p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
//             <div className="flex justify-between items-center mb-8">
//               <h2 className="text-2xl font-black text-white">Assign Staff to Shift</h2>
//               <button onClick={() => setShowAssignModal(false)} className="p-2 text-gray-500 hover:text-white transition-colors">
//                 <X className="w-6 h-6" />
//               </button>
//             </div>

//             {error && (
//               <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400 text-sm">
//                 <AlertTriangle className="w-5 h-5 flex-shrink-0" />
//                 {error}
//               </div>
//             )}

//             <form onSubmit={handleAssignShift} className="space-y-6">
//               <div className="space-y-2">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Select Shift</label>
//                 <select name="shiftId" required className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50">
//                   <option value="">Choose a shift...</option>
//                   {filteredShifts.map(s => <option key={s._id} value={s._id}>{s.name} ({s.startTime}–{s.endTime})</option>)}
//                 </select>
//               </div>
//               <div className="space-y-2">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Select Staff Member</label>
//                 <select name="staffId" required className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50">
//                   <option value="">Choose a staff member...</option>
//                   {staffList.map(s => <option key={s._id} value={s._id}>{s.name} ({s.role || 'Staff'})</option>)}
//                 </select>
//               </div>
//               <div className="space-y-2">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Date</label>
//                 <input name="date" type="date" required defaultValue={selectedDate} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50" />
//               </div>
//               <button
//                 type="submit"
//                 disabled={assigning}
//                 className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-black text-lg shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-2"
//               >
//                 {assigning ? <Loader2 className="w-6 h-6 animate-spin" /> : 'ASSIGN SHIFT'}
//               </button>
//             </form>
//           </GlassCard>
//         </div>
//       )}
//     </div>
//   );
// };



import React, { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  Plus,
  Users,
  Calendar,
  Search,
  X,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  Sunrise,
  AlertTriangle,
  Trash2,
  RefreshCw,
} from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import { useBranch } from '../context/BranchContext';
import { useAuth } from '../context/AuthContext';
import { useStaffList } from '../hooks/staff';
import { useAssignStaffToShift, useCreateShift, useShiftList } from '../hooks/shift';

type ShiftType = 'morning' | 'evening' | 'night' | 'custom';

interface ShiftRow {
  _id: string;
  name: string;
  shiftType: ShiftType;
  startTime: string;
  endTime: string;
  workingDays: number[];
  maxStaff?: number;
  isActive: boolean;
  createdAt: string;
}

interface StaffRow {
  _id: string;
  name?: string;
  email?: string;
  role?: string;
  staffType?: string;
  branchId?: string;
  status?: string;
  userId?: { _id: string; name?: string; email?: string; role?: string };
}

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

function getLocalDateInputValue(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Karachi' }).format(date);
}

function formatPKTTime12(time: string) {
  if (!time) return '--:--';
  const [hh, mm] = time.split(':').map(Number);
  if (Number.isNaN(hh) || Number.isNaN(mm)) return time;

  const suffix = hh >= 12 ? 'PM' : 'AM';
  const hour12 = hh % 12 || 12;
  return `${hour12}:${String(mm).padStart(2, '0')} ${suffix}`;
}

function shiftTypeLabel(type: ShiftType) {
  switch (type) {
    case 'morning':
      return 'Morning';
    case 'evening':
      return 'Evening';
    case 'night':
      return 'Night';
    default:
      return 'Custom';
  }
}

function staffLabel(member: StaffRow) {
  return member.name || member.userId?.name || 'Unknown';
}

function staffRole(member: StaffRow) {
  return String(member.role || member.staffType || member.userId?.role || 'other');
}

function buildPKTDateTime(dateInput: string) {
  return `${dateInput}T00:00:00+05:00`;
}

export const ShiftManagementView = () => {
  const { user } = useAuth();
  const { selectedBranchId, selectedBranchName } = useBranch();

  const effectiveBranchId =
    user?.role === 'manager'
      ? String(user?.branchId || '')
      : selectedBranchId && selectedBranchId !== 'all'
        ? selectedBranchId
        : '';

  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(getLocalDateInputValue());
  const [error, setError] = useState('');
  const [assigning, setAssigning] = useState(false);

  const [staffList, setStaffList] = useState<StaffRow[]>([]);

  const canManageShifts = user?.role === 'admin' || user?.role === 'manager';
  const canAssign = user?.role === 'admin' || user?.role === 'manager';

  const { data: shiftResponse, isLoading, refetch } = useShiftList(undefined, effectiveBranchId);
  const shifts = (shiftResponse?.data || []) as ShiftRow[];

  const createShift = useCreateShift(effectiveBranchId);
  const assignShift = useAssignStaffToShift(effectiveBranchId);

  const visibleShifts = useMemo(() => {
    return shifts.filter((shift) => shift.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [shifts, searchTerm]);

  const filteredAssignableStaff = useMemo(() => {
    const rows = staffList || [];
    if (user?.role === 'manager') {
      return rows.filter((s) => staffRole(s) !== 'manager');
    }
    return rows;
  }, [staffList, user?.role]);

  const fetchStaff = async () => {
    try {
      const { default: api } = await import('../config/api');
      const { data } = await api.get('/staff', {
        params: effectiveBranchId ? { branchId: effectiveBranchId } : undefined,
      });

      const rows: StaffRow[] = data?.data?.staff || data?.data?.data?.staff || data?.staff || [];
      setStaffList(Array.isArray(rows) ? rows : []);
    } catch {
      setStaffList([]);
    }
  };

  useEffect(() => {
    if (!effectiveBranchId) return;
    void refetch();
  }, [effectiveBranchId, refetch]);

  const openAssignModal = async () => {
    setError('');
    await fetchStaff();
    setShowAssignModal(true);
  };

  const handleCreateShift = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    const fd = new FormData(e.currentTarget);
    const workingDays = Array.from(fd.getAll('workingDays')).map((v) => Number(v));

    try {
      await createShift.mutateAsync({
        name: String(fd.get('name') || '').trim(),
        shiftType: (String(fd.get('shiftType') || 'custom') as ShiftType),
        startTime: String(fd.get('startTime') || ''),
        endTime: String(fd.get('endTime') || ''),
        breakMinutes: Number(fd.get('breakMinutes') || 30),
        workingDays,
        maxStaff: fd.get('maxStaff') ? Number(fd.get('maxStaff')) : undefined,
        isActive: true,
      });

      setShowCreateModal(false);
      e.currentTarget.reset();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to create shift');
    }
  };

  const handleAssignShift = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setAssigning(true);

    const fd = new FormData(e.currentTarget);

    try {
      await assignShift.mutateAsync({
        shiftId: String(fd.get('shiftId') || ''),
        staffProfileId: String(fd.get('staffProfileId') || ''),
        effectiveFrom: buildPKTDateTime(String(fd.get('effectiveFrom') || selectedDate)),
      });

      setShowAssignModal(false);
      e.currentTarget.reset();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to assign shift');
    } finally {
      setAssigning(false);
    }
  };

  const dayIcon = (startTime: string) => {
    const hour = Number(startTime.split(':')[0]);
    if (hour >= 5 && hour < 12) return <Sunrise className="w-4 h-4 text-amber-400" />;
    if (hour >= 12 && hour < 18) return <Sun className="w-4 h-4 text-yellow-400" />;
    return <Moon className="w-4 h-4 text-indigo-400" />;
  };

  if (!canManageShifts) {
    return (
      <div className="p-6 text-gray-300">
        You do not have access to shift management.
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            Shift Management
          </h1>
          <p className="text-gray-400 font-medium mt-1">
            {user?.role === 'admin'
              ? `Admin controls shifts for ${selectedBranchName}.`
              : 'Manager controls shifts for assigned branch only.'}
          </p>
        </div>

        <div className="flex gap-3">
          {canAssign && (
            <button
              onClick={openAssignModal}
              className="flex items-center px-5 py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-2xl transition-all font-bold text-sm"
            >
              <Users className="w-5 h-5 mr-2 text-indigo-400" />
              Assign Staff
            </button>
          )}
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white rounded-2xl shadow-xl shadow-indigo-500/20 transition-all font-black text-sm uppercase tracking-widest"
          >
            <Plus className="w-5 h-5 mr-2" />
            New Shift
          </button>
        </div>
      </div>

      {!effectiveBranchId && user?.role === 'admin' && (
        <GlassCard className="p-4 border border-amber-400/20 bg-amber-400/10 text-amber-200">
          Select a branch first to view or create shifts.
        </GlassCard>
      )}

      <GlassCard className="p-4 flex flex-col md:flex-row gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSelectedDate((prev) => {
              const d = new Date(prev);
              d.setDate(d.getDate() - 1);
              return getLocalDateInputValue(d);
            })}
            className="p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-gray-400 hover:text-white transition-all"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl">
            <Calendar className="w-4 h-4 text-indigo-400" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-white text-sm outline-none"
            />
          </div>

          <button
            onClick={() => setSelectedDate((prev) => {
              const d = new Date(prev);
              d.setDate(d.getDate() + 1);
              return getLocalDateInputValue(d);
            })}
            className="p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-gray-400 hover:text-white transition-all"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <button
            onClick={() => setSelectedDate(getLocalDateInputValue())}
            className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-indigo-400 hover:text-white transition-colors"
          >
            Today
          </button>
        </div>

        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input
            type="text"
            placeholder="Search shifts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500/50 transition-all"
          />
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <GlassCard className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Shifts</p>
              <p className="text-2xl font-black text-white mt-1">{visibleShifts.length}</p>
            </div>
            <div className="p-3 rounded-xl bg-indigo-500/10">
              <Clock className="w-6 h-6 text-indigo-400" />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Active</p>
              <p className="text-2xl font-black text-white mt-1">
                {visibleShifts.filter((s) => s.isActive).length}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-500/10">
              <Sun className="w-6 h-6 text-emerald-400" />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Selected Day</p>
              <p className="text-2xl font-black text-white mt-1">
                {DAY_LABELS[new Date(selectedDate).getDay()]}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-purple-500/10">
              <Calendar className="w-6 h-6 text-purple-400" />
            </div>
          </div>
        </GlassCard>
      </div>

      <GlassCard className="overflow-hidden">
        <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Shift Schedule</h2>
          <button
            onClick={() => refetch()}
            className="text-xs font-bold uppercase tracking-widest text-gray-400 hover:text-white flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Shift Name</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Time</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Days</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Created</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(4)].map((_, i) => (
                  <tr key={i} className="border-b border-white/5">
                    {[...Array(6)].map((_, j) => (
                      <td key={j} className="px-6 py-4">
                        <div className="h-4 bg-white/5 rounded animate-pulse w-24" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : visibleShifts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center">
                    <Clock className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400 font-semibold">No shifts found</p>
                    <p className="text-gray-600 text-sm mt-1">Create your first shift to start scheduling staff.</p>
                  </td>
                </tr>
              ) : (
                visibleShifts.map((shift) => (
                  <tr key={shift._id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {dayIcon(shift.startTime)}
                        <span className="font-semibold text-white">{shift.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-300 font-mono">
                        {formatPKTTime12(shift.startTime)} — {formatPKTTime12(shift.endTime)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-bold uppercase tracking-widest text-indigo-300">
                        {shiftTypeLabel(shift.shiftType)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-1">
                        {DAY_LABELS.map((day, idx) => (
                          <span
                            key={day}
                            className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold ${
                              shift.workingDays?.includes(idx)
                                ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                                : 'bg-white/5 text-gray-600 border border-white/5'
                            }`}
                          >
                            {day[0]}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${shift.isActive ? 'bg-emerald-500' : 'bg-gray-600'}`} />
                        <span className={`text-xs font-bold uppercase tracking-wider ${shift.isActive ? 'text-emerald-400' : 'text-gray-500'}`}>
                          {shift.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {shift.createdAt ? new Date(shift.createdAt).toLocaleDateString() : 'N/A'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {showCreateModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowCreateModal(false)} />
          <GlassCard className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-black text-white">Create New Shift</h2>
              <button onClick={() => setShowCreateModal(false)} className="p-2 text-gray-500 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400 text-sm">
                <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleCreateShift} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Shift Name</label>
                <input
                  name="name"
                  required
                  placeholder="e.g., Morning Shift"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500/50"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Shift Type</label>
                  <select
                    name="shiftType"
                    defaultValue="custom"
                    className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
                  >
                    <option value="morning">Morning</option>
                    <option value="evening">Evening</option>
                    <option value="night">Night</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Break Minutes</label>
                  <input
                    name="breakMinutes"
                    type="number"
                    min={0}
                    max={120}
                    defaultValue={30}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Start Time</label>
                  <input
                    name="startTime"
                    type="time"
                    required
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">End Time</label>
                  <input
                    name="endTime"
                    type="time"
                    required
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Working Days</label>
                <div className="grid grid-cols-7 gap-2">
                  {DAY_LABELS.map((day, idx) => (
                    <label
                      key={day}
                      className="flex items-center justify-center gap-2 p-3 rounded-xl border border-white/10 bg-white/5 text-white text-xs font-bold cursor-pointer"
                    >
                      <input type="checkbox" name="workingDays" value={idx} defaultChecked={idx >= 1 && idx <= 5} />
                      {day}
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Max Staff</label>
                <input
                  name="maxStaff"
                  type="number"
                  min={1}
                  placeholder="Optional"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
                />
              </div>

              <button
                type="submit"
                disabled={createShift.isPending}
                className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-black text-lg shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-2"
              >
                {createShift.isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : 'CREATE SHIFT'}
              </button>
            </form>
          </GlassCard>
        </div>
      )}

      {showAssignModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowAssignModal(false)} />
          <GlassCard className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-black text-white">Assign Staff to Shift</h2>
              <button onClick={() => setShowAssignModal(false)} className="p-2 text-gray-500 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400 text-sm">
                <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleAssignShift} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Select Shift</label>
                <select
                  name="shiftId"
                  required
                  className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
                >
                  <option value="">Choose a shift...</option>
                  {visibleShifts.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name} ({formatPKTTime12(s.startTime)}–{formatPKTTime12(s.endTime)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Select Staff</label>
                <select
                  name="staffProfileId"
                  required
                  className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
                >
                  <option value="">Choose a staff member...</option>
                  {filteredAssignableStaff.map((s) => (
                    <option key={s._id} value={s._id}>
                      {staffLabel(s)} ({staffRole(s)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Effective From</label>
                <input
                  name="effectiveFrom"
                  type="date"
                  required
                  defaultValue={selectedDate}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
                />
              </div>

              <button
                type="submit"
                disabled={assigning}
                className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-black text-lg shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-2"
              >
                {assigning ? <Loader2 className="w-6 h-6 animate-spin" /> : 'ASSIGN SHIFT'}
              </button>
            </form>
          </GlassCard>
        </div>
      )}
    </div>
  );
};