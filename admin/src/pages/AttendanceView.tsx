// import React, { useState } from 'react';
// import { 
//   UserCheck, Plus, AlertCircle, Calendar, Search, Loader2, Clock, CheckCircle, XCircle
// } from 'lucide-react';
// import { GlassCard } from '../components/ui/Cards';
// import { useBranch } from '../context/BranchContext';
// import { 
//   useAttendanceList, 
//   useCheckIn, 
//   useCheckOut, 
//   useManualAttendance 
// } from '../hooks/attendance';
// import { useStaffList } from '../hooks/staff';
// import toast from 'react-hot-toast';
// import { StaffMember } from '../services/staffService';

// export const AttendanceView = () => {
//   const { selectedBranchId } = useBranch();
//   const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
//   const [searchTerm, setSearchTerm] = useState('');
//   const [showManualModal, setShowManualModal] = useState(false);

//   // Queries
//   const { data: records = [], isLoading } = useAttendanceList({ date: selectedDate });
//   const { data: staffData } = useStaffList({ limit: 100 });
//   const staffMembers = staffData?.staff || [];

//   // Mutations
//   const checkInMutation = useCheckIn();
//   const checkOutMutation = useCheckOut();
//   const manualAttendanceMutation = useManualAttendance();

//   const handleCheckIn = async (staffId: string) => {
//     try {
//       await checkInMutation.mutateAsync({ staffId });
//     } catch (e) {
//       // toast in hook
//     }
//   };

//   const handleCheckOut = async (recordId: string) => {
//     try {
//       await checkOutMutation.mutateAsync({ id: recordId });
//     } catch (e) {
//       // toast in hook
//     }
//   };

//   const handleManualSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     const fd = new FormData(e.currentTarget);
//     const payload = {
//       staffId: fd.get('staffId') as string,
//       date: fd.get('date') as string,
//       checkIn: fd.get('checkIn') as string,
//       checkOut: (fd.get('checkOut') as string) || undefined,
//       status: fd.get('status') as any,
//       notes: (fd.get('notes') as string) || undefined,
//     };

//     try {
//       await manualAttendanceMutation.mutateAsync(payload);
//       setShowManualModal(false);
//     } catch (e) {
//       // toast in hook
//     }
//   };

//   const handleCopiedNum = async (staff:StaffMember)=>{
//      if (staff?.userId?.phone) {
//       navigator.clipboard.writeText(staff.userId.phone);
//       // Optional: Quick user feedback. You can replace this with a toast notification if you have one.
//       toast.success(`Copied: ${staff.userId.phone}`);
//     }
//   }
//   // Find attendance for each staff member on selected day
//   // const gridData = staffMembers.map(staff => {
//   //   // const record = records.find(r => r.staffId === staff._id);
//   //   const record = (Array.isArray(records) ? records : []).find(r => r.staffId === staff._id);
//   //   return {
//   //     staff,
//   //     record
//   //   };
//   // }).filter(item => 
//   //   item.staff.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
//   //   item.staff.position.toLowerCase().includes(searchTerm.toLowerCase())
//   // );
// const gridData = staffMembers.map(staff => {
//   const record = (Array.isArray(records) ? records : []).find(r => r.staffId === staff._id);
//   return {
//     staff,
//     record
//   };
// }).filter(item => {
//   // Use optional chaining (?.) and provide an empty string fallback ("")
//   const nameMatch = (item.staff?.name || "").toLowerCase().includes(searchTerm.toLowerCase());
//   const positionMatch = (item.staff?.position || "").toLowerCase().includes(searchTerm.toLowerCase());
  
//   return nameMatch || positionMatch;
// });
//   return (
//     <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//         <div>
//           <h1 className="text-3xl font-black text-white tracking-tight">Attendance Center</h1>
//           <p className="text-gray-400 font-medium mt-1">
//             Track daily logs, manage clock-in/out states, and record manual overrides.
//           </p>
//         </div>
//         <button
//           onClick={() => setShowManualModal(true)}
//           className="flex items-center px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white rounded-2xl shadow-xl shadow-indigo-500/20 transition-all font-black text-sm uppercase tracking-widest"
//         >
//           <Plus className="w-5 h-5 mr-2" /> Manual Entry
//         </button>
//       </div>

//       {/* Filters */}
//       <GlassCard className="p-4 flex flex-col md:flex-row gap-4 items-center">
//         <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl">
//           <Calendar className="w-4 h-4 text-indigo-400" />
//           <input
//             type="date"
//             value={selectedDate}
//             onChange={e => setSelectedDate(e.target.value)}
//             className="bg-transparent text-white text-sm outline-none"
//           />
//         </div>
//         <div className="flex-1 relative w-full">
//           <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
//           <input
//             type="text"
//             placeholder="Search staff by name or role..."
//             value={searchTerm}
//             onChange={e => setSearchTerm(e.target.value)}
//             className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500/50 transition-all"
//           />
//         </div>
//       </GlassCard>

//       {/* Grid */}
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//         {isLoading ? (
//           [...Array(6)].map((_, i) => <div key={i} className="h-48 rounded-3xl bg-white/5 animate-pulse" />)
//         ) : gridData.length === 0 ? (
//           <div className="col-span-full py-16 text-center">
//             <UserCheck className="w-12 h-12 text-gray-600 mx-auto mb-4" />
//             <p className="text-gray-400 font-semibold">No staff records found</p>
//           </div>
//         ) : (
//           gridData.map(({ staff, record }) => (
//             <GlassCard key={staff._id} className="p-6 relative flex flex-col justify-between">
//               <div>
//                 <div className="flex justify-between items-start mb-3">
//                   <div>
//                     <h3 className="font-bold text-white text-lg">{staff.userId.name}</h3>
//                     <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">{staff.staffType}</p>
//                     {/* <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">{staff.userId.phone}</p> */}
//                     <p 
//   className="text-xs text-gray-400 uppercase font-bold tracking-wider cursor-pointer hover:text-indigo-400 active:scale-95 transition-all duration-150"
//   title="Click to copy phone number"
//   onClick={() => {handleCopiedNum(staff)}}
// >
//   {staff?.userId?.phone || 'No Phone Number'}
// </p>

//                   </div>
//                   {record ? (
//                     <span className={`px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider ${
//                       record.status === 'present' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
//                       record.status === 'late' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
//                       'bg-rose-500/10 text-rose-400 border border-rose-500/20'
//                     }`}>
//                       {record.status}
//                     </span>
//                   ) : (
//                     <span className="px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider bg-white/5 text-gray-500 border border-white/5">
//                       No Log
//                     </span>
//                   )}
//                 </div>

//                 <div className="space-y-1.5 my-4">
//                   <div className="flex justify-between text-xs font-medium">
//                     <span className="text-gray-500">Check In</span>
//                     <span className="text-gray-300">{record?.checkIn ? new Date(record.checkIn).toLocaleTimeString() : '—'}</span>
//                   </div>
//                   <div className="flex justify-between text-xs font-medium">
//                     <span className="text-gray-500">Check Out</span>
//                     <span className="text-gray-300">{record?.checkOut ? new Date(record.checkOut).toLocaleTimeString() : '—'}</span>
//                   </div>
//                 </div>
//               </div>

//               <div className="mt-4 pt-4 border-t border-white/5">
//                 {!record ? (
//                   <button
//                     onClick={() => handleCheckIn(staff._id)}
//                     disabled={checkInMutation.isPending}
//                     className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
//                   >
//                     {checkInMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Clock className="w-4 h-4" />}
//                     Clock In Present
//                   </button>
//                 ) : !record.checkOut ? (
//                   <button
//                     onClick={() => handleCheckOut(record._id)}
//                     disabled={checkOutMutation.isPending}
//                     className="w-full py-2.5 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500 hover:text-white text-rose-400 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2"
//                   >
//                     {checkOutMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Clock className="w-4 h-4" />}
//                     Clock Out
//                   </button>
//                 ) : (
//                   <div className="w-full py-2.5 bg-white/5 border border-white/5 rounded-xl text-center text-xs font-bold text-gray-500 uppercase tracking-widest">
//                     Shift Completed
//                   </div>
//                 )}
//               </div>
//             </GlassCard>
//           ))
//         )}
//       </div>

//       {/* Manual Entry Modal */}
//       {showManualModal && (
//         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
//           <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowManualModal(false)} />
//           <GlassCard className="relative w-full max-w-md p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
//             <div className="flex justify-between items-center mb-6">
//               <h2 className="text-xl font-black text-white">Manual Attendance entry</h2>
//               <button onClick={() => setShowManualModal(false)} className="p-2 text-gray-500 hover:text-white transition-colors">
//                 <AlertCircle className="w-5 h-5" />
//               </button>
//             </div>

//             <form onSubmit={handleManualSubmit} className="space-y-4">
//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Staff Member</label>
//                 <select name="staffId" required className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white">
//                   <option value="">Choose staff...</option>
//                   {staffMembers.map(s => <option key={s._id} value={s._id}>{s.name} ({s.position})</option>)}
//                 </select>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Date</label>
//                 <input name="date" type="date" required defaultValue={selectedDate} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white" />
//               </div>

//               <div className="grid grid-cols-2 gap-4">
//                 <div className="space-y-1">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Clock In Time</label>
//                   <input name="checkIn" type="time" required className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white" />
//                 </div>
//                 <div className="space-y-1">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Clock Out Time</label>
//                   <input name="checkOut" type="time" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white" />
//                 </div>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Status</label>
//                 <select name="status" defaultValue="present" required className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white">
//                   <option value="present">Present</option>
//                   <option value="absent">Absent</option>
//                   <option value="late">Late</option>
//                   <option value="half_day">Half Day</option>
//                 </select>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Notes</label>
//                 <textarea name="notes" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white h-20 resize-none" />
//               </div>

//               <button
//                 type="submit"
//                 disabled={manualAttendanceMutation.isPending}
//                 className="w-full py-3.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-bold text-sm shadow-xl flex items-center justify-center gap-2"
//               >
//                 {manualAttendanceMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
//                 RECORD LOG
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
//   UserCheck,
//   Plus,
//   AlertCircle,
//   Calendar,
//   Search,
//   Loader2,
//   Clock,
// } from 'lucide-react';
// import { GlassCard } from '../components/ui/Cards';
// import { useBranch } from '../context/BranchContext';
// import {
//   useAttendanceList,
//   useCheckIn,
//   useCheckOut,
//   useManualAttendance,
// } from '../hooks/attendance';
// import { useStaffList } from '../hooks/staff';
// import toast from 'react-hot-toast';
// import { StaffMember } from '../services/staffService';

// function getPkDateString(date = new Date()) {
//   return new Intl.DateTimeFormat('en-CA', {
//     timeZone: 'Asia/Karachi',
//   }).format(date);
// }

// function formatPkTime(time?: string) {
//   if (!time) return '--';
//   const [hour, minute] = time.split(':').map(Number);
//   const date = new Date();
//   date.setHours(hour, minute || 0, 0, 0);
//   return date.toLocaleTimeString('en-PK', {
//     timeZone: 'Asia/Karachi',
//     hour: 'numeric',
//     minute: '2-digit',
//     hour12: true,
//   });
// }

// function formatPkDateTime(value?: string) {
//   if (!value) return '—';
//   const d = new Date(value);
//   if (Number.isNaN(d.getTime())) return '—';
//   return new Intl.DateTimeFormat('en-PK', {
//     timeZone: 'Asia/Karachi',
//     dateStyle: 'medium',
//     timeStyle: 'short',
//   }).format(d);
// }

// function addDaysToDateString(dateStr: string, days: number) {
//   const [year, month, day] = dateStr.split('-').map(Number);
//   const d = new Date(Date.UTC(year, month - 1, day));
//   d.setUTCDate(d.getUTCDate() + days);
//   return d.toISOString().slice(0, 10);
// }

// function toUtcMidnightIso(dateStr: string) {
//   return new Date(`${dateStr}T00:00:00.000Z`).toISOString();
// }

// function toPkTimeIso(dateStr: string, timeStr: string) {
//   return new Date(`${dateStr}T${timeStr}:00+05:00`).toISOString();
// }

// function resolveUserId(staff: StaffMember): string {
//   if (staff?.userId && typeof staff.userId === 'object') {
//     return staff.userId._id;
//   }
//   if (typeof staff?.userId === 'string') {
//     return staff.userId;
//   }
//   return '';
// }

// function resolveShiftInfo(staff: StaffMember, record: any) {
//   const shift =
//     (record?.shiftId && typeof record.shiftId === 'object' ? record.shiftId : null) ||
//     staff?.currentShift?.shift ||
//     null;

//   return shift;
// }

// function resolveAttendanceStaffId(record: any): string {
//   if (!record?.staffProfileId) return '';
//   if (typeof record.staffProfileId === 'string') return record.staffProfileId;
//   return record.staffProfileId._id || '';
// }

// export const AttendanceView = () => {
//   const { selectedBranchId } = useBranch();

//   const [selectedDate, setSelectedDate] = useState(() => getPkDateString());
//   const [searchTerm, setSearchTerm] = useState('');
//   const [showManualModal, setShowManualModal] = useState(false);
//   const [manualStaffId, setManualStaffId] = useState('');

//   const { data: attendanceData, isLoading } = useAttendanceList({ date: selectedDate });
//   const { data: staffData } = useStaffList({ limit: 100 });

//   const staffMembers = staffData?.staff || [];
//   const attendanceRecords = attendanceData?.attendance || [];

//   const checkInMutation = useCheckIn();
//   const checkOutMutation = useCheckOut();
//   const manualAttendanceMutation = useManualAttendance();

//   const recordByStaffId = useMemo(() => {
//     const map = new Map<string, any>();

//     for (const record of attendanceRecords) {
//       const id = resolveAttendanceStaffId(record);
//       if (id) {
//         map.set(id, record);
//       }
//     }

//     return map;
//   }, [attendanceRecords]);

//   const gridData = useMemo(() => {
//     return staffMembers
//       .map((staff) => {
//         const record = recordByStaffId.get(staff._id) || null;
//         return { staff, record };
//       })
//       .filter(({ staff }) => {
//         const userObj =
//           staff?.userId && typeof staff.userId === 'object' ? staff.userId : undefined;

//         const name = (staff?.name || userObj?.name || '').toLowerCase();
//         const role = (staff?.role || userObj?.role || 'other').toLowerCase();

//         const term = searchTerm.toLowerCase();
//         return name.includes(term) || role.includes(term);
//       });
//   }, [recordByStaffId, searchTerm, staffMembers]);

//   const handleCheckIn = async (staff: StaffMember) => {
//     try {
//       const userId = resolveUserId(staff);
//       if (!userId) {
//         toast.error('Missing user link for this staff member');
//         return;
//       }

//       await checkInMutation.mutateAsync({
//         staffProfileId: staff._id,
//         userId,
//         date: toUtcMidnightIso(selectedDate),
//         checkIn: new Date().toISOString(),
//         status: 'present',
//       });
//     } catch {
//       // handled by hook
//     }
//   };

//   const handleCheckOut = async (recordId: string) => {
//     try {
//       await checkOutMutation.mutateAsync({
//         id: recordId,
//         input: {
//           checkOutTime: new Date().toISOString(),
//         },
//       });
//     } catch {
//       // handled by hook
//     }
//   };

//   const handleManualSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     const fd = new FormData(e.currentTarget);

//     const staffId = String(fd.get('staffId') || '');
//     const date = String(fd.get('date') || '');
//     const checkInTime = String(fd.get('checkIn') || '');
//     const checkOutTime = String(fd.get('checkOut') || '');
//     const status = String(fd.get('status') || 'present') as any;
//     const notes = String(fd.get('notes') || '').trim() || undefined;

//     const selectedStaff = staffMembers.find((s) => s._id === staffId);
//     const userId = selectedStaff ? resolveUserId(selectedStaff) : '';

//     if (!staffId || !userId || !date || !checkInTime) {
//       toast.error('Please fill all required fields');
//       return;
//     }

//     try {
//       await manualAttendanceMutation.mutateAsync({
//         staffProfileId: staffId,
//         userId,
//         date: toUtcMidnightIso(date),
//         checkIn: toPkTimeIso(date, checkInTime),
//         checkOut: checkOutTime ? toPkTimeIso(date, checkOutTime) : undefined,
//         status,
//         notes,
//       });

//       setShowManualModal(false);
//       e.currentTarget.reset();
//       setManualStaffId('');
//     } catch {
//       // handled by hook
//     }
//   };

//   const handleCopiedNum = async (staff: StaffMember) => {
//     const phone =
//       (staff?.userId && typeof staff.userId === 'object' ? staff.userId.phone : '') ||
//       staff?.phone ||
//       '';

//     if (phone) {
//       await navigator.clipboard.writeText(phone);
//       toast.success(`Copied: ${phone}`);
//     }
//   };

//   return (
//     <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//         <div>
//           <h1 className="text-3xl font-black text-white tracking-tight">Attendance Center</h1>
//           <p className="text-gray-400 font-medium mt-1">
//             Track daily logs, manage clock-in/out states, and record manual overrides.
//           </p>
//         </div>

//         <button
//           onClick={() => setShowManualModal(true)}
//           className="flex items-center px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white rounded-2xl shadow-xl shadow-indigo-500/20 transition-all font-black text-sm uppercase tracking-widest"
//         >
//           <Plus className="w-5 h-5 mr-2" /> Manual Entry
//         </button>
//       </div>

//       {selectedBranchId === 'all' && (
//         <GlassCard className="p-4 border border-amber-400/20 bg-amber-400/10 text-amber-200">
//           Select a branch first to view attendance.
//         </GlassCard>
//       )}

//       <GlassCard className="p-4 flex flex-col md:flex-row gap-4 items-center">
//         <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl">
//           <Calendar className="w-4 h-4 text-indigo-400" />
//           <input
//             type="date"
//             value={selectedDate}
//             onChange={(e) => setSelectedDate(e.target.value)}
//             className="bg-transparent text-white text-sm outline-none"
//           />
//         </div>

//         <div className="flex items-center gap-2">
//           <button
//             type="button"
//             onClick={() => setSelectedDate((prev) => addDaysToDateString(prev, -1))}
//             className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white"
//           >
//             Prev
//           </button>
//           <button
//             type="button"
//             onClick={() => setSelectedDate(getPkDateString())}
//             className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white"
//           >
//             Today
//           </button>
//           <button
//             type="button"
//             onClick={() => setSelectedDate((prev) => addDaysToDateString(prev, 1))}
//             className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white"
//           >
//             Next
//           </button>
//         </div>

//         <div className="flex-1 relative w-full">
//           <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
//           <input
//             type="text"
//             placeholder="Search staff by name or role..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500/50 transition-all"
//           />
//         </div>
//       </GlassCard>

//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//         {isLoading ? (
//           [...Array(6)].map((_, i) => (
//             <div key={i} className="h-48 rounded-3xl bg-white/5 animate-pulse" />
//           ))
//         ) : gridData.length === 0 ? (
//           <div className="col-span-full py-16 text-center">
//             <UserCheck className="w-12 h-12 text-gray-600 mx-auto mb-4" />
//             <p className="text-gray-400 font-semibold">No staff records found</p>
//           </div>
//         ) : (
//           gridData.map(({ staff, record }) => {
//             const userObj =
//               staff?.userId && typeof staff.userId === 'object' ? staff.userId : undefined;

//             const displayName = staff?.name || userObj?.name || 'Unknown';
//             const role = staff?.role || userObj?.role || 'other';
//             const shift = resolveShiftInfo(staff, record);

//             return (
//               <GlassCard key={staff._id} className="p-6 relative flex flex-col justify-between">
//                 <div>
//                   <div className="flex justify-between items-start mb-3">
//                     <div>
//                       <h3 className="font-bold text-white text-lg">{displayName}</h3>
//                       <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">
//                         {role}
//                       </p>
                  
                     
//                     </div>

//                     {record ? (
//                       <span
//                         className={`px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider ${
//                           record.status === 'present'
//                             ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
//                             : record.status === 'late'
//                               ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
//                               : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
//                         }`}
//                       >
//                         {record.status}
//                       </span>
//                     ) : (
//                       <span className="px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider bg-white/5 text-gray-500 border border-white/5">
//                         No Log
//                       </span>
//                     )}
//                   </div>

//                   <div className="space-y-1.5 my-4">
//                     <div className="flex justify-between text-xs font-medium">
//                       <span className="text-gray-500">Shift</span>
//                       <span className="text-gray-300">
//                         {shift
//                           ? `${shift.name} (${formatPkTime(shift.startTime)} - ${formatPkTime(shift.endTime)})`
//                           : '—'}
//                       </span>
//                     </div>

//                     <div className="flex justify-between text-xs font-medium">
//                       <span className="text-gray-500">Check In</span>
//                       <span className="text-gray-300">
//                         {record?.checkIn ? formatPkDateTime(record.checkIn) : '—'}
//                       </span>
//                     </div>

//                     <div className="flex justify-between text-xs font-medium">
//                       <span className="text-gray-500">Check Out</span>
//                       <span className="text-gray-300">
//                         {record?.checkOut ? formatPkDateTime(record.checkOut) : '—'}
//                       </span>
//                     </div>

//                     <div className="flex justify-between text-xs font-medium">
//                       <span className="text-gray-500">Late Minutes</span>
//                       <span className="text-gray-300">{record?.lateMinutes ?? 0}</span>
//                     </div>
//                   </div>
//                 </div>

//                 <div className="mt-4 pt-4 border-t border-white/5">
//                   {!record ? (
//                     <button
//                       onClick={() => handleCheckIn(staff)}
//                       disabled={checkInMutation.isPending}
//                       className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
//                     >
//                       {checkInMutation.isPending ? (
//                         <Loader2 className="w-4 h-4 animate-spin" />
//                       ) : (
//                         <Clock className="w-4 h-4" />
//                       )}
//                       Clock In Present
//                     </button>
//                   ) : !record.checkOut ? (
//                     <button
//                       onClick={() => handleCheckOut(record._id)}
//                       disabled={checkOutMutation.isPending}
//                       className="w-full py-2.5 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500 hover:text-white text-rose-400 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2"
//                     >
//                       {checkOutMutation.isPending ? (
//                         <Loader2 className="w-4 h-4 animate-spin" />
//                       ) : (
//                         <Clock className="w-4 h-4" />
//                       )}
//                       Clock Out
//                     </button>
//                   ) : (
//                     <div className="w-full py-2.5 bg-white/5 border border-white/5 rounded-xl text-center text-xs font-bold text-gray-500 uppercase tracking-widest">
//                       Shift Completed
//                     </div>
//                   )}
//                 </div>
//               </GlassCard>
//             );
//           })
//         )}
//       </div>

//       {showManualModal && (
//         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
//           <div
//             className="absolute inset-0 bg-black/80 backdrop-blur-sm"
//             onClick={() => setShowManualModal(false)}
//           />
//           <GlassCard className="relative w-full max-w-md p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
//             <div className="flex justify-between items-center mb-6">
//               <h2 className="text-xl font-black text-white">Manual Attendance Entry</h2>
//               <button
//                 onClick={() => setShowManualModal(false)}
//                 className="p-2 text-gray-500 hover:text-white transition-colors"
//               >
//                 <AlertCircle className="w-5 h-5" />
//               </button>
//             </div>

//             <form onSubmit={handleManualSubmit} className="space-y-4">
//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
//                   Staff Member
//                 </label>
//                 <select
//                   name="staffId"
//                   required
//                   value={manualStaffId}
//                   onChange={(e) => setManualStaffId(e.target.value)}
//                   className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
//                 >
//                   <option value="">Choose staff...</option>
//                   {staffMembers.map((s) => (
//                     <option key={s._id} value={s._id}>
//                       {s.name || (typeof s.userId === 'object' ? s.userId.name : 'Unknown')} (
//                       {s.role || (typeof s.userId === 'object' ? s.userId.role : 'other')})
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Date</label>
//                 <input
//                   name="date"
//                   type="date"
//                   required
//                   defaultValue={selectedDate}
//                   className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                 />
//               </div>

//               <div className="grid grid-cols-2 gap-4">
//                 <div className="space-y-1">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
//                     Clock In Time
//                   </label>
//                   <input
//                     name="checkIn"
//                     type="time"
//                     required
//                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                   />
//                 </div>
//                 <div className="space-y-1">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
//                     Clock Out Time
//                   </label>
//                   <input
//                     name="checkOut"
//                     type="time"
//                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                   />
//                 </div>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Status</label>
//                 <select
//                   name="status"
//                   defaultValue="present"
//                   required
//                   className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
//                 >
//                   <option value="present">Present</option>
//                   <option value="absent">Absent</option>
//                   <option value="late">Late</option>
//                   <option value="half_day">Half Day</option>
//                   <option value="on_leave">On Leave</option>
//                   <option value="holiday">Holiday</option>
//                   <option value="sick">Sick</option>
//                 </select>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Notes</label>
//                 <textarea
//                   name="notes"
//                   className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white h-20 resize-none"
//                 />
//               </div>

//               <button
//                 type="submit"
//                 disabled={manualAttendanceMutation.isPending}
//                 className="w-full py-3.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-bold text-sm shadow-xl flex items-center justify-center gap-2"
//               >
//                 {manualAttendanceMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
//                 RECORD LOG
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
//   UserCheck,
//   Plus,
//   AlertCircle,
//   Calendar,
//   Search,
//   Loader2,
//   Clock,
//   ChevronLeft,
//   ChevronRight,
//   MapPin,
//   Timer,
//   BadgeCheck,
//   RefreshCw,
// } from 'lucide-react';
// import { GlassCard } from '../components/ui/Cards';
// import { useBranch } from '../context/BranchContext';
// import {
//   useAttendanceList,
//   useCheckIn,
//   useCheckOut,
//   useManualAttendance,
// } from '../hooks/attendance';
// import { useStaffList } from '../hooks/staff';
// import toast from 'react-hot-toast';
// import { StaffMember } from '../services/staffService';

// function getPkDateString(date = new Date()) {
//   return new Intl.DateTimeFormat('en-CA', {
//     timeZone: 'Asia/Karachi',
//   }).format(date);
// }

// function formatPkTime(value?: string) {
//   if (!value) return '--';
//   const d = new Date(value);
//   if (Number.isNaN(d.getTime())) return '--';

//   return new Intl.DateTimeFormat('en-PK', {
//     timeZone: 'Asia/Karachi',
//     hour: 'numeric',
//     minute: '2-digit',
//     hour12: true,
//   }).format(d);
// }

// function formatPkDateTime(value?: string) {
//   if (!value) return '—';
//   const d = new Date(value);
//   if (Number.isNaN(d.getTime())) return '—';

//   return new Intl.DateTimeFormat('en-PK', {
//     timeZone: 'Asia/Karachi',
//     dateStyle: 'medium',
//     timeStyle: 'short',
//   }).format(d);
// }

// function addDaysToDateString(dateStr: string, days: number) {
//   const [year, month, day] = dateStr.split('-').map(Number);
//   const d = new Date(Date.UTC(year, month - 1, day));
//   d.setUTCDate(d.getUTCDate() + days);
//   return d.toISOString().slice(0, 10);
// }

// function toUtcMidnightIso(dateStr: string) {
//   return new Date(`${dateStr}T00:00:00.000Z`).toISOString();
// }

// function toPkTimeIso(dateStr: string, timeStr: string) {
//   return new Date(`${dateStr}T${timeStr}:00+05:00`).toISOString();
// }

// function resolveUserId(staff: StaffMember): string {
//   if (staff?.userId && typeof staff.userId === 'object') {
//     return staff.userId._id;
//   }
//   if (typeof staff?.userId === 'string') {
//     return staff.userId;
//   }
//   return '';
// }

// function resolveShiftInfo(staff: StaffMember, record: any) {
//   const recordShift =
//     record?.shiftId && typeof record.shiftId === 'object' ? record.shiftId : null;

//   const staffShift =
//     staff?.currentShift?.shift && typeof staff.currentShift.shift === 'object'
//       ? staff.currentShift.shift
//       : null;

//   return recordShift || staffShift || null;
// }

// function resolveBranchLabel(branchId: any) {
//   if (!branchId) return 'Selected branch';
//   if (typeof branchId === 'string') return branchId;
//   return branchId?.name || branchId?._id || 'Selected branch';
// }

// export const AttendanceView = () => {
//   const { selectedBranchId, selectedBranchName } = useBranch();

//   const [selectedDate, setSelectedDate] = useState(() => getPkDateString());
//   const [searchTerm, setSearchTerm] = useState('');
//   const [showManualModal, setShowManualModal] = useState(false);
//   const [manualStaffId, setManualStaffId] = useState('');

//   const branchLocked = !!selectedBranchId && selectedBranchId !== 'all';

//   const { data: attendanceData, isLoading, refetch, isFetching } = useAttendanceList({
//     date: selectedDate,
//     branchId: branchLocked ? selectedBranchId : undefined,
//   });

//   const { data: staffData, isLoading: staffLoading } = useStaffList(
//     {
//       limit: 100,
//       branchId: branchLocked ? selectedBranchId : undefined,
//     },
//     branchLocked ? selectedBranchId : undefined,
//   );

//   const staffMembers = staffData?.staff || [];
//   const attendanceRecords = attendanceData?.attendance || [];

//   const checkInMutation = useCheckIn();
//   const checkOutMutation = useCheckOut();
//   const manualAttendanceMutation = useManualAttendance();

//   const recordByStaffId = useMemo(() => {
//     const map = new Map<string, any>();

//     for (const record of attendanceRecords) {
//       const staffObj =
//         record?.staffProfileId && typeof record.staffProfileId === 'object'
//           ? record.staffProfileId
//           : null;

//       const id =
//         staffObj?._id ||
//         (typeof record?.staffProfileId === 'string' ? record.staffProfileId : '');

//       if (id) map.set(id, record);
//     }

//     return map;
//   }, [attendanceRecords]);

//   const gridData = useMemo(() => {
//     return staffMembers
//       .map((staff) => {
//         const record = recordByStaffId.get(staff._id) || null;
//         return { staff, record };
//       })
//       .filter(({ staff }) => {
//         const userObj =
//           staff?.userId && typeof staff.userId === 'object' ? staff.userId : undefined;

//         const name = (staff?.name || userObj?.name || '').toLowerCase();
//         const role = (staff?.role || userObj?.role || 'other').toLowerCase();

//         const query = searchTerm.toLowerCase();
//         return name.includes(query) || role.includes(query);
//       });
//   }, [recordByStaffId, searchTerm, staffMembers]);

//   const handleCheckIn = async (staff: StaffMember) => {
//     try {
//       const userId = resolveUserId(staff);
//       if (!userId) {
//         toast.error('Missing user link for this staff member');
//         return;
//       }

//       await checkInMutation.mutateAsync({
//         staffProfileId: staff._id,
//         userId,
//         date: toUtcMidnightIso(selectedDate),
//         checkIn: new Date().toISOString(),
//         status: 'present',
//       });
//     } catch {
//       // toast handled in hook
//     }
//   };

//   const handleCheckOut = async (recordId: string) => {
//     try {
//       await checkOutMutation.mutateAsync({
//         id: recordId,
//         input: {
//           checkOutTime: new Date().toISOString(),
//         },
//       });
//     } catch {
//       // toast handled in hook
//     }
//   };

//   const handleManualSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     const fd = new FormData(e.currentTarget);

//     const staffId = String(fd.get('staffId') || '');
//     const date = String(fd.get('date') || '');
//     const checkInTime = String(fd.get('checkIn') || '');
//     const checkOutTime = String(fd.get('checkOut') || '');
//     const status = String(fd.get('status') || 'present') as any;
//     const notes = String(fd.get('notes') || '').trim() || undefined;

//     const selectedStaff = staffMembers.find((s) => s._id === staffId);
//     const userId = selectedStaff ? resolveUserId(selectedStaff) : '';

//     if (!staffId || !userId || !date || !checkInTime) {
//       toast.error('Please fill all required fields');
//       return;
//     }

//     try {
//       await manualAttendanceMutation.mutateAsync({
//         staffProfileId: staffId,
//         userId,
//         date: toUtcMidnightIso(date),
//         checkIn: toPkTimeIso(date, checkInTime),
//         checkOut: checkOutTime ? toPkTimeIso(date, checkOutTime) : undefined,
//         status,
//         notes,
//       });

//       setShowManualModal(false);
//       setManualStaffId('');
//       e.currentTarget.reset();
//     } catch {
//       // toast handled in hook
//     }
//   };

//   const handleCopiedNum = async (staff: StaffMember) => {
//     const phone =
//       (staff?.userId && typeof staff.userId === 'object' ? staff.userId.phone : '') ||
//       staff?.phone ||
//       '';

//     if (phone) {
//       await navigator.clipboard.writeText(phone);
//       toast.success(`Copied: ${phone}`);
//     }
//   };

//   const selectedStaffForManual = staffMembers.find((s) => s._id === manualStaffId);

//   const todayLabel = new Intl.DateTimeFormat('en-PK', {
//     timeZone: 'Asia/Karachi',
//     weekday: 'long',
//     month: 'short',
//     day: 'numeric',
//     year: 'numeric',
//   }).format(new Date(`${selectedDate}T00:00:00.000Z`));

//   return (
//     <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//         <div>
//           <h1 className="text-3xl font-black text-white tracking-tight">Attendance Center</h1>
//           <p className="text-gray-400 font-medium mt-1">
//             Branch-safe attendance tracking with shift timing, late minutes, and overtime.
//           </p>
//         </div>

//         <div className="flex gap-3">
//           <button
//             onClick={() => refetch()}
//             className="flex items-center px-5 py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-2xl transition-all font-bold text-sm"
//           >
//             <RefreshCw className={`w-5 h-5 mr-2 ${isFetching ? 'animate-spin' : ''}`} />
//             Refresh
//           </button>

//           <button
//             onClick={() => setShowManualModal(true)}
//             disabled={!branchLocked}
//             className="flex items-center px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl shadow-xl shadow-indigo-500/20 transition-all font-black text-sm uppercase tracking-widest"
//           >
//             <Plus className="w-5 h-5 mr-2" /> Manual Entry
//           </button>
//         </div>
//       </div>

//       {!branchLocked && (
//         <GlassCard className="p-4 border border-amber-400/20 bg-amber-400/10 text-amber-200">
//           Select one branch first. Attendance is branch-wise and cannot be mixed across branches.
//         </GlassCard>
//       )}

//       <GlassCard className="p-4 flex flex-col md:flex-row gap-4 items-center">
//         <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl">
//           <Calendar className="w-4 h-4 text-indigo-400" />
//           <input
//             type="date"
//             value={selectedDate}
//             onChange={(e) => setSelectedDate(e.target.value)}
//             className="bg-transparent text-white text-sm outline-none"
//           />
//         </div>

//         <div className="flex items-center gap-2">
//           <button
//             type="button"
//             onClick={() => setSelectedDate((prev) => addDaysToDateString(prev, -1))}
//             className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white"
//           >
//             <ChevronLeft className="w-5 h-5" />
//           </button>
//           <button
//             type="button"
//             onClick={() => setSelectedDate(getPkDateString())}
//             className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white text-xs font-bold uppercase tracking-wider"
//           >
//             Today
//           </button>
//           <button
//             type="button"
//             onClick={() => setSelectedDate((prev) => addDaysToDateString(prev, 1))}
//             className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white"
//           >
//             <ChevronRight className="w-5 h-5" />
//           </button>
//         </div>

//         <div className="flex-1 relative w-full">
//           <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
//           <input
//             type="text"
//             placeholder="Search staff by name or role..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500/50 transition-all"
//           />
//         </div>
//       </GlassCard>

//       <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Branch</p>
//               <p className="text-lg font-black text-white mt-1">{selectedBranchName || 'Selected branch'}</p>
//             </div>
//             <div className="p-3 rounded-xl bg-indigo-500/10">
//               <MapPin className="w-6 h-6 text-indigo-400" />
//             </div>
//           </div>
//         </GlassCard>

//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Date</p>
//               <p className="text-lg font-black text-white mt-1">{todayLabel}</p>
//             </div>
//             <div className="p-3 rounded-xl bg-purple-500/10">
//               <Calendar className="w-6 h-6 text-purple-400" />
//             </div>
//           </div>
//         </GlassCard>

//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Records</p>
//               <p className="text-lg font-black text-white mt-1">
//                 {attendanceRecords.length} today
//               </p>
//             </div>
//             <div className="p-3 rounded-xl bg-emerald-500/10">
//               <BadgeCheck className="w-6 h-6 text-emerald-400" />
//             </div>
//           </div>
//         </GlassCard>
//       </div>

//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//         {isLoading || staffLoading ? (
//           [...Array(6)].map((_, i) => (
//             <div key={i} className="h-56 rounded-3xl bg-white/5 animate-pulse" />
//           ))
//         ) : gridData.length === 0 ? (
//           <div className="col-span-full py-16 text-center rounded-3xl border border-white/10 bg-white/5">
//             <UserCheck className="w-12 h-12 text-gray-600 mx-auto mb-4" />
//             <p className="text-gray-400 font-semibold">No staff records found</p>
//             <p className="text-gray-600 text-sm mt-1">
//               {branchLocked ? 'No staff in this branch or no attendance for selected date.' : 'Select a branch first.'}
//             </p>
//           </div>
//         ) : (
//           gridData.map(({ staff, record }) => {
//             const userObj =
//               staff?.userId && typeof staff.userId === 'object' ? staff.userId : undefined;

//             const displayName = staff?.name || userObj?.name || 'Unknown';
//             const role = staff?.role || userObj?.role || 'other';
//             const shift = resolveShiftInfo(staff, record);

//             const hasCheckIn = !!record?.checkIn;
//             const hasCheckOut = !!record?.checkOut;

//             return (
//               <GlassCard key={staff._id} className="p-6 relative flex flex-col justify-between">
//                 <div>
//                   <div className="flex justify-between items-start mb-3 gap-4">
//                     <div>
//                       <h3 className="font-bold text-white text-lg">{displayName}</h3>
//                       <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">
//                         {role}
//                       </p>
//                       <p
//                         className="text-xs text-gray-400 uppercase font-bold tracking-wider cursor-pointer hover:text-indigo-400 active:scale-95 transition-all duration-150"
//                         title="Click to copy phone number"
//                         onClick={() => handleCopiedNum(staff)}
//                       >
//                         {userObj?.phone || staff?.phone || 'No Phone Number'}
//                       </p>
//                     </div>

//                     {record ? (
//                       <span
//                         className={`px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider ${
//                           record.status === 'present'
//                             ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
//                             : record.status === 'late'
//                               ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
//                               : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
//                         }`}
//                       >
//                         {record.status}
//                       </span>
//                     ) : (
//                       <span className="px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider bg-white/5 text-gray-500 border border-white/5">
//                         No Log
//                       </span>
//                     )}
//                   </div>

//                   <div className="space-y-2 my-4">
//                     <InfoRow label="Shift" value={shift ? shift.name : '—'} />
//                     <InfoRow
//                       label="Shift Time"
//                       value={
//                         shift
//                           ? `${formatPkTime(shift.startTime)} - ${formatPkTime(shift.endTime)}`
//                           : '—'
//                       }
//                     />
//                     <InfoRow
//                       label="Check In"
//                       value={record?.checkIn ? formatPkDateTime(record.checkIn) : '—'}
//                     />
//                     <InfoRow
//                       label="Check Out"
//                       value={record?.checkOut ? formatPkDateTime(record.checkOut) : '—'}
//                     />
//                     <InfoRow
//                       label="Late Minutes"
//                       value={String(record?.lateMinutes ?? 0)}
//                     />
//                     <InfoRow
//                       label="Overtime Minutes"
//                       value={String(record?.overtimeMinutes ?? 0)}
//                     />
//                     <InfoRow
//                       label="Working Hours"
//                       value={String(record?.workingHours ?? 0)}
//                     />
//                     <InfoRow
//                       label="Branch"
//                       value={resolveBranchLabel(staff?.branchId)}
//                     />
//                   </div>

//                   {shift && (
//                     <div className="mt-4 p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20">
//                       <div className="flex items-center gap-2 text-indigo-300 text-xs font-black uppercase tracking-widest mb-1">
//                         <Timer className="w-4 h-4" />
//                         Shift Snapshot
//                       </div>
//                       <p className="text-sm text-gray-300">
//                         Break: {shift.breakMinutes ?? 0} min • Grace: {shift.lateGraceMinutes ?? 0} min • OT starts after {shift.overtimeAllowedAfterMinutes ?? 0} min
//                       </p>
//                     </div>
//                   )}
//                 </div>

//                 <div className="mt-4 pt-4 border-t border-white/5">
//                   {!record ? (
//                     <button
//                       onClick={() => handleCheckIn(staff)}
//                       disabled={checkInMutation.isPending || !branchLocked}
//                       className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
//                     >
//                       {checkInMutation.isPending ? (
//                         <Loader2 className="w-4 h-4 animate-spin" />
//                       ) : (
//                         <Clock className="w-4 h-4" />
//                       )}
//                       Clock In Present
//                     </button>
//                   ) : !hasCheckOut ? (
//                     <button
//                       onClick={() => handleCheckOut(record._id)}
//                       disabled={checkOutMutation.isPending}
//                       className="w-full py-2.5 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500 hover:text-white text-rose-400 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2"
//                     >
//                       {checkOutMutation.isPending ? (
//                         <Loader2 className="w-4 h-4 animate-spin" />
//                       ) : (
//                         <Clock className="w-4 h-4" />
//                       )}
//                       Clock Out
//                     </button>
//                   ) : (
//                     <div className="w-full py-2.5 bg-white/5 border border-white/5 rounded-xl text-center text-xs font-bold text-gray-500 uppercase tracking-widest">
//                       Shift Completed
//                     </div>
//                   )}
//                 </div>
//               </GlassCard>
//             );
//           })
//         )}
//       </div>

//       {showManualModal && (
//         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
//           <div
//             className="absolute inset-0 bg-black/80 backdrop-blur-sm"
//             onClick={() => setShowManualModal(false)}
//           />
//           <GlassCard className="relative w-full max-w-md p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto">
//             <div className="flex justify-between items-center mb-6">
//               <h2 className="text-xl font-black text-white">Manual Attendance Entry</h2>
//               <button
//                 onClick={() => setShowManualModal(false)}
//                 className="p-2 text-gray-500 hover:text-white transition-colors"
//               >
//                 <AlertCircle className="w-5 h-5" />
//               </button>
//             </div>

//             <form onSubmit={handleManualSubmit} className="space-y-4">
//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
//                   Staff Member
//                 </label>
//                 <select
//                   name="staffId"
//                   required
//                   value={manualStaffId}
//                   onChange={(e) => setManualStaffId(e.target.value)}
//                   className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
//                 >
//                   <option value="">Choose staff...</option>
//                   {staffMembers.map((s) => (
//                     <option key={s._id} value={s._id}>
//                       {s.name || (typeof s.userId === 'object' ? s.userId.name : 'Unknown')} (
//                       {s.role || (typeof s.userId === 'object' ? s.userId.role : 'other')})
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Date</label>
//                 <input
//                   name="date"
//                   type="date"
//                   required
//                   defaultValue={selectedDate}
//                   className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                 />
//               </div>

//               <div className="grid grid-cols-2 gap-4">
//                 <div className="space-y-1">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
//                     Clock In Time
//                   </label>
//                   <input
//                     name="checkIn"
//                     type="time"
//                     required
//                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                   />
//                 </div>
//                 <div className="space-y-1">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
//                     Clock Out Time
//                   </label>
//                   <input
//                     name="checkOut"
//                     type="time"
//                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                   />
//                 </div>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Status</label>
//                 <select
//                   name="status"
//                   defaultValue="present"
//                   required
//                   className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
//                 >
//                   <option value="present">Present</option>
//                   <option value="absent">Absent</option>
//                   <option value="late">Late</option>
//                   <option value="half_day">Half Day</option>
//                   <option value="on_leave">On Leave</option>
//                   <option value="holiday">Holiday</option>
//                   <option value="sick">Sick</option>
//                 </select>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Notes</label>
//                 <textarea
//                   name="notes"
//                   className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white h-20 resize-none"
//                 />
//               </div>

//               <button
//                 type="submit"
//                 disabled={manualAttendanceMutation.isPending}
//                 className="w-full py-3.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-bold text-sm shadow-xl flex items-center justify-center gap-2"
//               >
//                 {manualAttendanceMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
//                 RECORD LOG
//               </button>
//             </form>
//           </GlassCard>
//         </div>
//       )}
//     </div>
//   );
// };

// const InfoRow = ({ label, value }: { label: string; value: string }) => {
//   return (
//     <div className="flex justify-between text-xs font-medium gap-3">
//       <span className="text-gray-500 whitespace-nowrap">{label}</span>
//       <span className="text-gray-300 text-right break-words">{value}</span>
//     </div>
//   );
// };



// import React, { useMemo, useState } from 'react';
// import {
//   UserCheck,
//   Plus,
//   AlertCircle,
//   Calendar,
//   Search,
//   Loader2,
//   Clock,
//   ChevronLeft,
//   ChevronRight,
//   MapPin,
//   Timer,
//   BadgeCheck,
//   RefreshCw,
//   TrendingUp,
//   TimerReset,
// } from 'lucide-react';
// import { GlassCard } from '../components/ui/Cards';
// import { useBranch } from '../context/BranchContext';
// import {
//   useAttendanceList,
//   useCheckIn,
//   useCheckOut,
//   useManualAttendance,
// } from '../hooks/attendance';
// import { useStaffList } from '../hooks/staff';
// import toast from 'react-hot-toast';
// import { StaffMember } from '../services/staffService';

// function getPkDateString(date = new Date()) {
//   return new Intl.DateTimeFormat('en-CA', {
//     timeZone: 'Asia/Karachi',
//   }).format(date);
// }

// function formatPkTime(value?: string) {
//   if (!value) return '--';
//   const d = new Date(value);
//   if (Number.isNaN(d.getTime())) return '--';

//   return new Intl.DateTimeFormat('en-PK', {
//     timeZone: 'Asia/Karachi',
//     hour: 'numeric',
//     minute: '2-digit',
//     hour12: true,
//   }).format(d);
// }

// function formatPkDateTime(value?: string) {
//   if (!value) return '—';
//   const d = new Date(value);
//   if (Number.isNaN(d.getTime())) return '—';

//   return new Intl.DateTimeFormat('en-PK', {
//     timeZone: 'Asia/Karachi',
//     dateStyle: 'medium',
//     timeStyle: 'short',
//   }).format(d);
// }

// function addDaysToDateString(dateStr: string, days: number) {
//   const [year, month, day] = dateStr.split('-').map(Number);
//   const d = new Date(Date.UTC(year, month - 1, day));
//   d.setUTCDate(d.getUTCDate() + days);
//   return d.toISOString().slice(0, 10);
// }

// function toUtcMidnightIso(dateStr: string) {
//   return new Date(`${dateStr}T00:00:00.000Z`).toISOString();
// }

// function toPkTimeIso(dateStr: string, timeStr: string) {
//   return new Date(`${dateStr}T${timeStr}:00+05:00`).toISOString();
// }

// function resolveUserId(staff: StaffMember): string {
//   if (staff?.userId && typeof staff.userId === 'object') {
//     return staff.userId._id;
//   }
//   if (typeof staff?.userId === 'string') {
//     return staff.userId;
//   }
//   return '';
// }

// function resolveShiftInfo(staff: StaffMember, record: any) {
//   const recordShift =
//     record?.shiftId && typeof record.shiftId === 'object' ? record.shiftId : null;

//   const snapshot = record?.shiftSnapshot && typeof record.shiftSnapshot === 'object'
//     ? record.shiftSnapshot
//     : null;

//   const staffShift =
//     staff?.currentShift?.shift && typeof staff.currentShift.shift === 'object'
//       ? staff.currentShift.shift
//       : null;

//   return recordShift || snapshot || staffShift || null;
// }

// function resolveBranchLabel(branchId: any, selectedBranchName: string) {
//   if (!branchId) return selectedBranchName || 'Selected branch';
//   if (typeof branchId === 'string') return selectedBranchName || branchId;
//   return branchId?.name || branchId?._id || selectedBranchName || 'Selected branch';
// }

// const InfoRow = ({ label, value }: { label: string; value: string }) => (
//   <div className="flex justify-between text-xs font-medium gap-3">
//     <span className="text-gray-500 whitespace-nowrap">{label}</span>
//     <span className="text-gray-300 text-right break-words">{value}</span>
//   </div>
// );

// export const AttendanceView = () => {
//   const { selectedBranchId, selectedBranchName } = useBranch();

//   const [selectedDate, setSelectedDate] = useState(() => getPkDateString());
//   const [searchTerm, setSearchTerm] = useState('');
//   const [showManualModal, setShowManualModal] = useState(false);
//   const [manualStaffId, setManualStaffId] = useState('');

//   const branchLocked = !!selectedBranchId && selectedBranchId !== 'all';

//   const { data: attendanceData, isLoading, refetch, isFetching } = useAttendanceList({
//     date: selectedDate,
//   });

//   const { data: staffData, isLoading: staffLoading } = useStaffList(
//     { limit: 100 },
//     branchLocked ? selectedBranchId : undefined,
//   );

//   const staffMembers = staffData?.staff || [];
//   const attendanceRecords = attendanceData?.attendance || [];

//   const checkInMutation = useCheckIn();
//   const checkOutMutation = useCheckOut();
//   const manualAttendanceMutation = useManualAttendance();

//   const recordByStaffId = useMemo(() => {
//     const map = new Map<string, any>();

//     for (const record of attendanceRecords) {
//       const staffObj =
//         record?.staffProfileId && typeof record.staffProfileId === 'object'
//           ? record.staffProfileId
//           : null;

//       const id =
//         staffObj?._id ||
//         (typeof record?.staffProfileId === 'string' ? record.staffProfileId : '');

//       if (id) map.set(id, record);
//     }

//     return map;
//   }, [attendanceRecords]);

//   const totals = useMemo(() => {
//     return attendanceRecords.reduce(
//       (acc, record) => {
//         acc.late += Number(record?.lateMinutes || 0);
//         acc.overtime += Number(record?.overtimeMinutes || 0);
//         acc.working += Number(record?.workingHours || 0);
//         return acc;
//       },
//       { late: 0, overtime: 0, working: 0 },
//     );
//   }, [attendanceRecords]);

//   const gridData = useMemo(() => {
//     const query = searchTerm.toLowerCase();

//     return staffMembers
//       .map((staff) => {
//         const record = recordByStaffId.get(staff._id) || null;
//         return { staff, record };
//       })
//       .filter(({ staff }) => {
//         const userObj =
//           staff?.userId && typeof staff.userId === 'object' ? staff.userId : undefined;

//         const name = (staff?.name || userObj?.name || '').toLowerCase();
//         const role = (staff?.role || userObj?.role || 'other').toLowerCase();

//         return name.includes(query) || role.includes(query);
//       });
//   }, [recordByStaffId, searchTerm, staffMembers]);

//   const handleCheckIn = async (staff: StaffMember) => {
//     try {
//       const userId = resolveUserId(staff);
//       if (!userId) {
//         toast.error('Missing user link for this staff member');
//         return;
//       }

//       await checkInMutation.mutateAsync({
//         staffProfileId: staff._id,
//         userId,
//         date: toUtcMidnightIso(selectedDate),
//         checkIn: new Date().toISOString(),
//         status: 'present',
//       });
//     } catch {
//       // toast handled in hook
//     }
//   };

//   const handleCheckOut = async (recordId: string) => {
//     try {
//       await checkOutMutation.mutateAsync({
//         id: recordId,
//         input: {
//           checkOutTime: new Date().toISOString(),
//         },
//       });
//     } catch {
//       // toast handled in hook
//     }
//   };

//   const handleManualSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     const fd = new FormData(e.currentTarget);

//     const staffId = String(fd.get('staffId') || '');
//     const date = String(fd.get('date') || '');
//     const checkInTime = String(fd.get('checkIn') || '');
//     const checkOutTime = String(fd.get('checkOut') || '');
//     const status = String(fd.get('status') || 'present') as any;
//     const notes = String(fd.get('notes') || '').trim() || undefined;

//     const selectedStaff = staffMembers.find((s) => s._id === staffId);
//     const userId = selectedStaff ? resolveUserId(selectedStaff) : '';

//     if (!staffId || !userId || !date || !checkInTime) {
//       toast.error('Please fill all required fields');
//       return;
//     }

//     try {
//       await manualAttendanceMutation.mutateAsync({
//         staffProfileId: staffId,
//         userId,
//         date: toUtcMidnightIso(date),
//         checkIn: toPkTimeIso(date, checkInTime),
//         checkOut: checkOutTime ? toPkTimeIso(date, checkOutTime) : undefined,
//         status,
//         notes,
//       });

//       setShowManualModal(false);
//       setManualStaffId('');
//       e.currentTarget.reset();
//     } catch {
//       // toast handled in hook
//     }
//   };

//   const handleCopiedNum = async (staff: StaffMember) => {
//     const phone =
//       (staff?.userId && typeof staff.userId === 'object' ? staff.userId.phone : '') ||
//       staff?.phone ||
//       '';

//     if (phone) {
//       await navigator.clipboard.writeText(phone);
//       toast.success(`Copied: ${phone}`);
//     }
//   };

//   const todayLabel = new Intl.DateTimeFormat('en-PK', {
//     timeZone: 'Asia/Karachi',
//     weekday: 'long',
//     month: 'short',
//     day: 'numeric',
//     year: 'numeric',
//   }).format(new Date(`${selectedDate}T00:00:00.000Z`));

//   return (
//     <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//         <div>
//           <h1 className="text-3xl font-black text-white tracking-tight">Attendance Center</h1>
//           <p className="text-gray-400 font-medium mt-1">
//             Branch-safe attendance tracking with shift timing, late minutes, and overtime.
//           </p>
//         </div>

//         <div className="flex gap-3">
//           <button
//             onClick={() => refetch()}
//             className="flex items-center px-5 py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-2xl transition-all font-bold text-sm"
//           >
//             <RefreshCw className={`w-5 h-5 mr-2 ${isFetching ? 'animate-spin' : ''}`} />
//             Refresh
//           </button>

//           <button
//             onClick={() => setShowManualModal(true)}
//             disabled={!branchLocked}
//             className="flex items-center px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl shadow-xl shadow-indigo-500/20 transition-all font-black text-sm uppercase tracking-widest"
//           >
//             <Plus className="w-5 h-5 mr-2" /> Manual Entry
//           </button>
//         </div>
//       </div>

//       {!branchLocked && (
//         <GlassCard className="p-4 border border-amber-400/20 bg-amber-400/10 text-amber-200">
//           Select one branch first. Attendance is branch-wise and cannot be mixed across branches.
//         </GlassCard>
//       )}

//       <GlassCard className="p-4 flex flex-col md:flex-row gap-4 items-center">
//         <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl">
//           <Calendar className="w-4 h-4 text-indigo-400" />
//           <input
//             type="date"
//             value={selectedDate}
//             onChange={(e) => setSelectedDate(e.target.value)}
//             className="bg-transparent text-white text-sm outline-none"
//           />
//         </div>

//         <div className="flex items-center gap-2">
//           <button
//             type="button"
//             onClick={() => setSelectedDate((prev) => addDaysToDateString(prev, -1))}
//             className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white"
//           >
//             <ChevronLeft className="w-5 h-5" />
//           </button>
//           <button
//             type="button"
//             onClick={() => setSelectedDate(getPkDateString())}
//             className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white text-xs font-bold uppercase tracking-wider"
//           >
//             Today
//           </button>
//           <button
//             type="button"
//             onClick={() => setSelectedDate((prev) => addDaysToDateString(prev, 1))}
//             className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white"
//           >
//             <ChevronRight className="w-5 h-5" />
//           </button>
//         </div>

//         <div className="flex-1 relative w-full">
//           <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
//           <input
//             type="text"
//             placeholder="Search staff by name or role..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500/50 transition-all"
//           />
//         </div>
//       </GlassCard>

//       <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Branch</p>
//               <p className="text-lg font-black text-white mt-1">{selectedBranchName || 'Selected branch'}</p>
//             </div>
//             <div className="p-3 rounded-xl bg-indigo-500/10">
//               <MapPin className="w-6 h-6 text-indigo-400" />
//             </div>
//           </div>
//         </GlassCard>

//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Date</p>
//               <p className="text-lg font-black text-white mt-1">{todayLabel}</p>
//             </div>
//             <div className="p-3 rounded-xl bg-purple-500/10">
//               <Calendar className="w-6 h-6 text-purple-400" />
//             </div>
//           </div>
//         </GlassCard>

//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Late / OT</p>
//               <p className="text-lg font-black text-white mt-1">
//                 {totals.late}m / {totals.overtime}m
//               </p>
//             </div>
//             <div className="p-3 rounded-xl bg-amber-500/10">
//               <TimerReset className="w-6 h-6 text-amber-400" />
//             </div>
//           </div>
//         </GlassCard>

//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Working</p>
//               <p className="text-lg font-black text-white mt-1">{totals.working.toFixed(2)}h</p>
//             </div>
//             <div className="p-3 rounded-xl bg-emerald-500/10">
//               <TrendingUp className="w-6 h-6 text-emerald-400" />
//             </div>
//           </div>
//         </GlassCard>
//       </div>

//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//         {isLoading || staffLoading ? (
//           [...Array(6)].map((_, i) => (
//             <div key={i} className="h-56 rounded-3xl bg-white/5 animate-pulse" />
//           ))
//         ) : gridData.length === 0 ? (
//           <div className="col-span-full py-16 text-center rounded-3xl border border-white/10 bg-white/5">
//             <UserCheck className="w-12 h-12 text-gray-600 mx-auto mb-4" />
//             <p className="text-gray-400 font-semibold">No staff records found</p>
//             <p className="text-gray-600 text-sm mt-1">
//               {branchLocked ? 'No staff in this branch or no attendance for selected date.' : 'Select a branch first.'}
//             </p>
//           </div>
//         ) : (
//           gridData.map(({ staff, record }) => {
//             const userObj =
//               staff?.userId && typeof staff.userId === 'object' ? staff.userId : undefined;

//             const displayName = staff?.name || userObj?.name || 'Unknown';
//             const role = staff?.role || userObj?.role || 'other';
//             const shift = resolveShiftInfo(staff, record);

//             const hasCheckIn = !!record?.checkIn;
//             const hasCheckOut = !!record?.checkOut;
//             const branchLabel = resolveBranchLabel(record?.branchId || staff?.branchId, selectedBranchName);

//             return (
//               <GlassCard key={staff._id} className="p-6 relative flex flex-col justify-between">
//                 <div>
//                   <div className="flex justify-between items-start mb-3 gap-4">
//                     <div>
//                       <h3 className="font-bold text-white text-lg">{displayName}</h3>
//                       <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">
//                         {role}
//                       </p>
//                       <p
//                         className="text-xs text-gray-400 uppercase font-bold tracking-wider cursor-pointer hover:text-indigo-400 active:scale-95 transition-all duration-150"
//                         title="Click to copy phone number"
//                         onClick={() => handleCopiedNum(staff)}
//                       >
//                         {userObj?.phone || staff?.phone || 'No Phone Number'}
//                       </p>
//                     </div>

//                     {record ? (
//                       <span
//                         className={`px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider ${
//                           record.status === 'present'
//                             ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
//                             : record.status === 'late'
//                               ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
//                               : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
//                         }`}
//                       >
//                         {record.status}
//                       </span>
//                     ) : (
//                       <span className="px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider bg-white/5 text-gray-500 border border-white/5">
//                         No Log
//                       </span>
//                     )}
//                   </div>

//                   <div className="space-y-2 my-4">
//                     <InfoRow label="Shift" value={shift ? (shift.shiftName || shift.name || 'Assigned shift') : '—'} />
//                     <InfoRow
//                       label="Shift Time"
//                       value={
//                         shift
//                           ? `${formatPkTime(shift.startTime)} - ${formatPkTime(shift.endTime)}`
//                           : '—'
//                       }
//                     />
//                     <InfoRow
//                       label="Check In"
//                       value={record?.checkIn ? formatPkDateTime(record.checkIn) : '—'}
//                     />
//                     <InfoRow
//                       label="Check Out"
//                       value={record?.checkOut ? formatPkDateTime(record.checkOut) : '—'}
//                     />
//                     <InfoRow
//                       label="Late Minutes"
//                       value={String(record?.lateMinutes ?? 0)}
//                     />
//                     <InfoRow
//                       label="Overtime Minutes"
//                       value={String(record?.overtimeMinutes ?? 0)}
//                     />
//                     <InfoRow
//                       label="Gross Working Minutes"
//                       value={String(record?.grossWorkingMinutes ?? 0)}
//                     />
//                     <InfoRow
//                       label="Net Working Minutes"
//                       value={String(record?.netWorkingMinutes ?? 0)}
//                     />
//                     <InfoRow
//                       label="Working Hours"
//                       value={`${Number(record?.workingHours ?? 0).toFixed(2)}h`}
//                     />
//                     <InfoRow
//                       label="Branch"
//                       value={branchLabel}
//                     />
//                   </div>

//                   {shift && (
//                     <div className="mt-4 p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20">
//                       <div className="flex items-center gap-2 text-indigo-300 text-xs font-black uppercase tracking-widest mb-1">
//                         <Timer className="w-4 h-4" />
//                         Shift Snapshot
//                       </div>
//                       <p className="text-sm text-gray-300">
//                         Break: {shift.breakMinutes ?? 0} min • Grace: {shift.lateGraceMinutes ?? 0} min • OT starts after {shift.overtimeAllowedAfterMinutes ?? 0} min
//                       </p>
//                     </div>
//                   )}

//                   {record?.notes && (
//                     <div className="mt-4 p-3 rounded-2xl bg-white/5 border border-white/10">
//                       <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Notes</p>
//                       <p className="text-sm text-gray-300">{record.notes}</p>
//                     </div>
//                   )}
//                 </div>

//                 <div className="mt-4 pt-4 border-t border-white/5">
//                   {!record ? (
//                     <button
//                       onClick={() => handleCheckIn(staff)}
//                       disabled={checkInMutation.isPending || !branchLocked}
//                       className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
//                     >
//                       {checkInMutation.isPending ? (
//                         <Loader2 className="w-4 h-4 animate-spin" />
//                       ) : (
//                         <Clock className="w-4 h-4" />
//                       )}
//                       Clock In Present
//                     </button>
//                   ) : !hasCheckOut ? (
//                     <button
//                       onClick={() => handleCheckOut(record._id)}
//                       disabled={checkOutMutation.isPending}
//                       className="w-full py-2.5 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500 hover:text-white text-rose-400 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2"
//                     >
//                       {checkOutMutation.isPending ? (
//                         <Loader2 className="w-4 h-4 animate-spin" />
//                       ) : (
//                         <Clock className="w-4 h-4" />
//                       )}
//                       Clock Out
//                     </button>
//                   ) : (
//                     <div className="w-full py-2.5 bg-white/5 border border-white/5 rounded-xl text-center text-xs font-bold text-gray-500 uppercase tracking-widest">
//                       Shift Completed
//                     </div>
//                   )}
//                 </div>
//               </GlassCard>
//             );
//           })
//         )}
//       </div>

//       {showManualModal && (
//         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
//           <div
//             className="absolute inset-0 bg-black/80 backdrop-blur-sm"
//             onClick={() => setShowManualModal(false)}
//           />
//           <GlassCard className="relative w-full max-w-md p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto">
//             <div className="flex justify-between items-center mb-6">
//               <h2 className="text-xl font-black text-white">Manual Attendance Entry</h2>
//               <button
//                 onClick={() => setShowManualModal(false)}
//                 className="p-2 text-gray-500 hover:text-white transition-colors"
//               >
//                 <AlertCircle className="w-5 h-5" />
//               </button>
//             </div>

//             <form onSubmit={handleManualSubmit} className="space-y-4">
//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
//                   Staff Member
//                 </label>
//                 <select
//                   name="staffId"
//                   required
//                   value={manualStaffId}
//                   onChange={(e) => setManualStaffId(e.target.value)}
//                   className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
//                 >
//                   <option value="">Choose staff...</option>
//                   {staffMembers.map((s) => (
//                     <option key={s._id} value={s._id}>
//                       {s.name || (typeof s.userId === 'object' ? s.userId.name : 'Unknown')} (
//                       {s.role || (typeof s.userId === 'object' ? s.userId.role : 'other')})
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Date</label>
//                 <input
//                   name="date"
//                   type="date"
//                   required
//                   defaultValue={selectedDate}
//                   className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                 />
//               </div>

//               <div className="grid grid-cols-2 gap-4">
//                 <div className="space-y-1">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
//                     Clock In Time
//                   </label>
//                   <input
//                     name="checkIn"
//                     type="time"
//                     required
//                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                   />
//                 </div>
//                 <div className="space-y-1">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
//                     Clock Out Time
//                   </label>
//                   <input
//                     name="checkOut"
//                     type="time"
//                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                   />
//                 </div>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Status</label>
//                 <select
//                   name="status"
//                   defaultValue="present"
//                   required
//                   className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
//                 >
//                   <option value="present">Present</option>
//                   <option value="absent">Absent</option>
//                   <option value="late">Late</option>
//                   <option value="half_day">Half Day</option>
//                   <option value="on_leave">On Leave</option>
//                   <option value="holiday">Holiday</option>
//                   <option value="sick">Sick</option>
//                 </select>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Notes</label>
//                 <textarea
//                   name="notes"
//                   className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white h-20 resize-none"
//                 />
//               </div>

//               <button
//                 type="submit"
//                 disabled={manualAttendanceMutation.isPending}
//                 className="w-full py-3.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-bold text-sm shadow-xl flex items-center justify-center gap-2"
//               >
//                 {manualAttendanceMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
//                 RECORD LOG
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
//   UserCheck,
//   Plus,
//   AlertCircle,
//   Calendar,
//   Search,
//   Loader2,
//   Clock,
//   ChevronLeft,
//   ChevronRight,
//   MapPin,
//   Timer,
//   BadgeCheck,
//   RefreshCw,
//   TrendingUp,
//   TimerReset,
// } from 'lucide-react';
// import { GlassCard } from '../components/ui/Cards';
// import { useBranch } from '../context/BranchContext';
// import {
//   useAttendanceList,
//   useCheckIn,
//   useCheckOut,
//   useManualAttendance,
// } from '../hooks/attendance';
// import { useStaffList } from '../hooks/staff';
// import toast from 'react-hot-toast';
// import { StaffMember } from '../services/staffService';
// import { formatMinutes, formatShiftTime } from '../utils/timeFormatter';

// function getPkDateString(date = new Date()) {
//   return new Intl.DateTimeFormat('en-CA', {
//     timeZone: 'Asia/Karachi',
//   }).format(date);
// }

// function formatPkDateTime(value?: string) {
//   if (!value) return '—';
//   const d = new Date(value);
//   if (Number.isNaN(d.getTime())) return '—';

//   return new Intl.DateTimeFormat('en-PK', {
//     timeZone: 'Asia/Karachi',
//     dateStyle: 'medium',
//     timeStyle: 'short',
//   }).format(d);
// }

// function addDaysToDateString(dateStr: string, days: number) {
//   const [year, month, day] = dateStr.split('-').map(Number);
//   const d = new Date(Date.UTC(year, month - 1, day));
//   d.setUTCDate(d.getUTCDate() + days);
//   return d.toISOString().slice(0, 10);
// }

// function toUtcMidnightIso(dateStr: string) {
//   return new Date(`${dateStr}T00:00:00.000Z`).toISOString();
// }

// function toPkTimeIso(dateStr: string, timeStr: string) {
//   return new Date(`${dateStr}T${timeStr}:00+05:00`).toISOString();
// }

// function resolveUserId(staff: StaffMember): string {
//   if (staff?.userId && typeof staff.userId === 'object') {
//     return staff.userId._id;
//   }
//   if (typeof staff?.userId === 'string') {
//     return staff.userId;
//   }
//   return '';
// }

// function resolveShiftInfo(staff: StaffMember, record: any) {
//   const recordShift =
//     record?.shiftId && typeof record.shiftId === 'object' ? record.shiftId : null;

//   const snapshot =
//     record?.shiftSnapshot && typeof record.shiftSnapshot === 'object'
//       ? record.shiftSnapshot
//       : null;

//   const staffShift =
//     staff?.currentShift?.shift && typeof staff.currentShift.shift === 'object'
//       ? staff.currentShift.shift
//       : null;

//   return recordShift || snapshot || staffShift || null;
// }

// function resolveBranchLabel(branchId: any, selectedBranchName: string) {
//   if (!branchId) return selectedBranchName || 'Selected branch';
//   if (typeof branchId === 'string') return selectedBranchName || branchId;
//   return branchId?.name || branchId?._id || selectedBranchName || 'Selected branch';
// }

// const InfoRow = ({ label, value }: { label: string; value: string }) => (
//   <div className="flex justify-between text-xs font-medium gap-3">
//     <span className="text-gray-500 whitespace-nowrap">{label}</span>
//     <span className="text-gray-300 text-right break-words">{value}</span>
//   </div>
// );

// export const AttendanceView = () => {
//   const { selectedBranchId, selectedBranchName } = useBranch();

//   const [selectedDate, setSelectedDate] = useState(() => getPkDateString());
//   const [searchTerm, setSearchTerm] = useState('');
//   const [showManualModal, setShowManualModal] = useState(false);
//   const [manualStaffId, setManualStaffId] = useState('');

//   const branchLocked = !!selectedBranchId && selectedBranchId !== 'all';

//   const { data: attendanceData, isLoading, refetch, isFetching } = useAttendanceList({
//     date: selectedDate,
//   });

//   const { data: staffData, isLoading: staffLoading } = useStaffList(
//     { limit: 100 },
//     branchLocked ? selectedBranchId : undefined,
//   );

//   const staffMembers = staffData?.staff || [];
//   const attendanceRecords = attendanceData?.attendance || [];

//   const checkInMutation = useCheckIn();
//   const checkOutMutation = useCheckOut();
//   const manualAttendanceMutation = useManualAttendance();

//   const recordByStaffId = useMemo(() => {
//     const map = new Map<string, any>();

//     for (const record of attendanceRecords) {
//       const staffObj =
//         record?.staffProfileId && typeof record.staffProfileId === 'object'
//           ? record.staffProfileId
//           : null;

//       const id =
//         staffObj?._id ||
//         (typeof record?.staffProfileId === 'string' ? record.staffProfileId : '');

//       if (id) map.set(id, record);
//     }

//     return map;
//   }, [attendanceRecords]);

//   const totals = useMemo(() => {
//     return attendanceRecords.reduce(
//       (acc, record) => {
//         acc.late += Number(record?.lateMinutes || 0);
//         acc.overtime += Number(record?.overtimeMinutes || 0);
//         acc.working += Number(record?.workingHours || 0);
//         return acc;
//       },
//       { late: 0, overtime: 0, working: 0 },
//     );
//   }, [attendanceRecords]);

//   const gridData = useMemo(() => {
//     const query = searchTerm.toLowerCase();

//     return staffMembers
//       .map((staff) => {
//         const record = recordByStaffId.get(staff._id) || null;
//         return { staff, record };
//       })
//       .filter(({ staff }) => {
//         const userObj =
//           staff?.userId && typeof staff.userId === 'object' ? staff.userId : undefined;

//         const name = (staff?.name || userObj?.name || '').toLowerCase();
//         const role = (staff?.role || userObj?.role || 'other').toLowerCase();

//         return name.includes(query) || role.includes(query);
//       });
//   }, [recordByStaffId, searchTerm, staffMembers]);

//   const handleCheckIn = async (staff: StaffMember) => {
//     try {
//       const userId = resolveUserId(staff);
//       if (!userId) {
//         toast.error('Missing user link for this staff member');
//         return;
//       }

//       await checkInMutation.mutateAsync({
//         staffProfileId: staff._id,
//         userId,
//         date: toUtcMidnightIso(selectedDate),
//         checkIn: new Date().toISOString(),
//         status: 'present',
//       });
//     } catch {
//       // toast handled in hook
//     }
//   };

//   const handleCheckOut = async (recordId: string) => {
//     try {
//       await checkOutMutation.mutateAsync({
//         id: recordId,
//         input: {
//           checkOutTime: new Date().toISOString(),
//         },
//       });
//     } catch {
//       // toast handled in hook
//     }
//   };

//   const handleManualSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     const fd = new FormData(e.currentTarget);

//     const staffId = String(fd.get('staffId') || '');
//     const date = String(fd.get('date') || '');
//     const checkInTime = String(fd.get('checkIn') || '');
//     const checkOutTime = String(fd.get('checkOut') || '');
//     const status = String(fd.get('status') || 'present') as any;
//     const notes = String(fd.get('notes') || '').trim() || undefined;

//     const selectedStaff = staffMembers.find((s) => s._id === staffId);
//     const userId = selectedStaff ? resolveUserId(selectedStaff) : '';

//     if (!staffId || !userId || !date || !checkInTime) {
//       toast.error('Please fill all required fields');
//       return;
//     }

//     try {
//       await manualAttendanceMutation.mutateAsync({
//         staffProfileId: staffId,
//         userId,
//         date: toUtcMidnightIso(date),
//         checkIn: toPkTimeIso(date, checkInTime),
//         checkOut: checkOutTime ? toPkTimeIso(date, checkOutTime) : undefined,
//         status,
//         notes,
//       });

//       setShowManualModal(false);
//       setManualStaffId('');
//       e.currentTarget.reset();
//     } catch {
//       // toast handled in hook
//     }
//   };

//   const handleCopiedNum = async (staff: StaffMember) => {
//     const phone =
//       (staff?.userId && typeof staff.userId === 'object' ? staff.userId.phone : '') ||
//       staff?.phone ||
//       '';

//     if (phone) {
//       await navigator.clipboard.writeText(phone);
//       toast.success(`Copied: ${phone}`);
//     }
//   };

//   const todayLabel = new Intl.DateTimeFormat('en-PK', {
//     timeZone: 'Asia/Karachi',
//     weekday: 'long',
//     month: 'short',
//     day: 'numeric',
//     year: 'numeric',
//   }).format(new Date(`${selectedDate}T00:00:00.000Z`));

//   return (
//     <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//         <div>
//           <h1 className="text-3xl font-black text-white tracking-tight">Attendance Center</h1>
//           <p className="text-gray-400 font-medium mt-1">
//             Branch-safe attendance tracking with shift timing, late minutes, and overtime.
//           </p>
//         </div>

//         <div className="flex gap-3">
//           <button
//             onClick={() => refetch()}
//             className="flex items-center px-5 py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-2xl transition-all font-bold text-sm"
//           >
//             <RefreshCw className={`w-5 h-5 mr-2 ${isFetching ? 'animate-spin' : ''}`} />
//             Refresh
//           </button>

//           <button
//             onClick={() => setShowManualModal(true)}
//             disabled={!branchLocked}
//             className="flex items-center px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl shadow-xl shadow-indigo-500/20 transition-all font-black text-sm uppercase tracking-widest"
//           >
//             <Plus className="w-5 h-5 mr-2" /> Manual Entry
//           </button>
//         </div>
//       </div>

//       {!branchLocked && (
//         <GlassCard className="p-4 border border-amber-400/20 bg-amber-400/10 text-amber-200">
//           Select one branch first. Attendance is branch-wise and cannot be mixed across branches.
//         </GlassCard>
//       )}

//       <GlassCard className="p-4 flex flex-col md:flex-row gap-4 items-center">
//         <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl">
//           <Calendar className="w-4 h-4 text-indigo-400" />
//           <input
//             type="date"
//             value={selectedDate}
//             onChange={(e) => setSelectedDate(e.target.value)}
//             className="bg-transparent text-white text-sm outline-none"
//           />
//         </div>

//         <div className="flex items-center gap-2">
//           <button
//             type="button"
//             onClick={() => setSelectedDate((prev) => addDaysToDateString(prev, -1))}
//             className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white"
//           >
//             <ChevronLeft className="w-5 h-5" />
//           </button>
//           <button
//             type="button"
//             onClick={() => setSelectedDate(getPkDateString())}
//             className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white text-xs font-bold uppercase tracking-wider"
//           >
//             Today
//           </button>
//           <button
//             type="button"
//             onClick={() => setSelectedDate((prev) => addDaysToDateString(prev, 1))}
//             className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white"
//           >
//             <ChevronRight className="w-5 h-5" />
//           </button>
//         </div>

//         <div className="flex-1 relative w-full">
//           <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
//           <input
//             type="text"
//             placeholder="Search staff by name or role..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500/50 transition-all"
//           />
//         </div>
//       </GlassCard>

//       <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Branch</p>
//               <p className="text-lg font-black text-white mt-1">{selectedBranchName || 'Selected branch'}</p>
//             </div>
//             <div className="p-3 rounded-xl bg-indigo-500/10">
//               <MapPin className="w-6 h-6 text-indigo-400" />
//             </div>
//           </div>
//         </GlassCard>

//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Date</p>
//               <p className="text-lg font-black text-white mt-1">{todayLabel}</p>
//             </div>
//             <div className="p-3 rounded-xl bg-purple-500/10">
//               <Calendar className="w-6 h-6 text-purple-400" />
//             </div>
//           </div>
//         </GlassCard>

//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Late / OT</p>
//               <p className="text-lg font-black text-white mt-1">
//                 {formatMinutes(totals.late)} / {formatMinutes(totals.overtime)}
//               </p>
//             </div>
//             <div className="p-3 rounded-xl bg-amber-500/10">
//               <TimerReset className="w-6 h-6 text-amber-400" />
//             </div>
//           </div>
//         </GlassCard>

//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Working</p>
//               <p className="text-lg font-black text-white mt-1">{totals.working.toFixed(2)}h</p>
//             </div>
//             <div className="p-3 rounded-xl bg-emerald-500/10">
//               <TrendingUp className="w-6 h-6 text-emerald-400" />
//             </div>
//           </div>
//         </GlassCard>
//       </div>

//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//         {isLoading || staffLoading ? (
//           [...Array(6)].map((_, i) => (
//             <div key={i} className="h-56 rounded-3xl bg-white/5 animate-pulse" />
//           ))
//         ) : gridData.length === 0 ? (
//           <div className="col-span-full py-16 text-center rounded-3xl border border-white/10 bg-white/5">
//             <UserCheck className="w-12 h-12 text-gray-600 mx-auto mb-4" />
//             <p className="text-gray-400 font-semibold">No staff records found</p>
//             <p className="text-gray-600 text-sm mt-1">
//               {branchLocked ? 'No staff in this branch or no attendance for selected date.' : 'Select a branch first.'}
//             </p>
//           </div>
//         ) : (
//           gridData.map(({ staff, record }) => {
//             const userObj =
//               staff?.userId && typeof staff.userId === 'object' ? staff.userId : undefined;

//             const displayName = staff?.name || userObj?.name || 'Unknown';
//             const role = staff?.role || userObj?.role || 'other';
//             const shift = resolveShiftInfo(staff, record);

//             const hasCheckIn = !!record?.checkIn;
//             const hasCheckOut = !!record?.checkOut;
//             const branchLabel = resolveBranchLabel(
//               record?.branchId || staff?.branchId,
//               selectedBranchName,
//             );

//             return (
//               <GlassCard key={staff._id} className="p-6 relative flex flex-col justify-between">
//                 <div>
//                   <div className="flex justify-between items-start mb-3 gap-4">
//                     <div>
//                       <h3 className="font-bold text-white text-lg">{displayName}</h3>
//                       <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">
//                         {role}
//                       </p>
//                       <p
//                         className="text-xs text-gray-400 uppercase font-bold tracking-wider cursor-pointer hover:text-indigo-400 active:scale-95 transition-all duration-150"
//                         title="Click to copy phone number"
//                         onClick={() => handleCopiedNum(staff)}
//                       >
//                         {userObj?.phone || staff?.phone || 'No Phone Number'}
//                       </p>
//                     </div>

//                     {record ? (
//                       <span
//                         className={`px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider ${
//                           record.status === 'present'
//                             ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
//                             : record.status === 'late'
//                               ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
//                               : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
//                         }`}
//                       >
//                         {record.status}
//                       </span>
//                     ) : (
//                       <span className="px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider bg-white/5 text-gray-500 border border-white/5">
//                         No Log
//                       </span>
//                     )}
//                   </div>

//                   <div className="space-y-2 my-4">
//                     <InfoRow
//                       label="Shift"
//                       value={shift ? (shift.shiftName || shift.name || 'Assigned shift') : '—'}
//                     />
//                     <InfoRow
//                       label="Shift Time"
//                       value={shift ? formatShiftTime(record || staff) : '—'}
//                     />
//                     <InfoRow
//                       label="Check In"
//                       value={record?.checkIn ? formatPkDateTime(record.checkIn) : '—'}
//                     />
//                     <InfoRow
//                       label="Check Out"
//                       value={record?.checkOut ? formatPkDateTime(record.checkOut) : '—'}
//                     />
//                     <InfoRow
//                       label="Late"
//                       value={formatMinutes(record?.lateMinutes ?? 0)}
//                     />
//                     <InfoRow
//                       label="Overtime"
//                       value={formatMinutes(record?.overtimeMinutes ?? 0)}
//                     />
//                     <InfoRow
//                       label="Gross Working"
//                       value={formatMinutes(record?.grossWorkingMinutes ?? 0)}
//                     />
//                     <InfoRow
//                       label="Net Working"
//                       value={formatMinutes(record?.netWorkingMinutes ?? 0)}
//                     />
//                     <InfoRow
//                       label="Working Hours"
//                       value={`${Number(record?.workingHours ?? 0).toFixed(2)}h`}
//                     />
//                     <InfoRow label="Branch" value={branchLabel} />
//                   </div>

//                   {shift && (
//                     <div className="mt-4 p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20">
//                       <div className="flex items-center gap-2 text-indigo-300 text-xs font-black uppercase tracking-widest mb-1">
//                         <Timer className="w-4 h-4" />
//                         Shift Snapshot
//                       </div>
//                       <p className="text-sm text-gray-300">
//                         Break: {shift.breakMinutes ?? 0} min • Grace: {shift.lateGraceMinutes ?? 0} min • OT starts after {shift.overtimeAllowedAfterMinutes ?? 0} min
//                       </p>
//                     </div>
//                   )}

//                   {record?.notes && (
//                     <div className="mt-4 p-3 rounded-2xl bg-white/5 border border-white/10">
//                       <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Notes</p>
//                       <p className="text-sm text-gray-300">{record.notes}</p>
//                     </div>
//                   )}
//                 </div>

//                 <div className="mt-4 pt-4 border-t border-white/5">
//                   {!record ? (
//                     <button
//                       onClick={() => handleCheckIn(staff)}
//                       disabled={checkInMutation.isPending || !branchLocked}
//                       className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
//                     >
//                       {checkInMutation.isPending ? (
//                         <Loader2 className="w-4 h-4 animate-spin" />
//                       ) : (
//                         <Clock className="w-4 h-4" />
//                       )}
//                       Clock In Present
//                     </button>
//                   ) : !hasCheckOut ? (
//                     <button
//                       onClick={() => handleCheckOut(record._id)}
//                       disabled={checkOutMutation.isPending}
//                       className="w-full py-2.5 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500 hover:text-white text-rose-400 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2"
//                     >
//                       {checkOutMutation.isPending ? (
//                         <Loader2 className="w-4 h-4 animate-spin" />
//                       ) : (
//                         <Clock className="w-4 h-4" />
//                       )}
//                       Clock Out
//                     </button>
//                   ) : (
//                     <div className="w-full py-2.5 bg-white/5 border border-white/5 rounded-xl text-center text-xs font-bold text-gray-500 uppercase tracking-widest">
//                       Shift Completed
//                     </div>
//                   )}
//                 </div>
//               </GlassCard>
//             );
//           })
//         )}
//       </div>

//       {showManualModal && (
//         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
//           <div
//             className="absolute inset-0 bg-black/80 backdrop-blur-sm"
//             onClick={() => setShowManualModal(false)}
//           />
//           <GlassCard className="relative w-full max-w-md p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto">
//             <div className="flex justify-between items-center mb-6">
//               <h2 className="text-xl font-black text-white">Manual Attendance Entry</h2>
//               <button
//                 onClick={() => setShowManualModal(false)}
//                 className="p-2 text-gray-500 hover:text-white transition-colors"
//               >
//                 <AlertCircle className="w-5 h-5" />
//               </button>
//             </div>

//             <form onSubmit={handleManualSubmit} className="space-y-4">
//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
//                   Staff Member
//                 </label>
//                 <select
//                   name="staffId"
//                   required
//                   value={manualStaffId}
//                   onChange={(e) => setManualStaffId(e.target.value)}
//                   className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
//                 >
//                   <option value="">Choose staff...</option>
//                   {staffMembers.map((s) => (
//                     <option key={s._id} value={s._id}>
//                       {s.name || (typeof s.userId === 'object' ? s.userId.name : 'Unknown')} (
//                       {s.role || (typeof s.userId === 'object' ? s.userId.role : 'other')})
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Date</label>
//                 <input
//                   name="date"
//                   type="date"
//                   required
//                   defaultValue={selectedDate}
//                   className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                 />
//               </div>

//               <div className="grid grid-cols-2 gap-4">
//                 <div className="space-y-1">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
//                     Clock In Time
//                   </label>
//                   <input
//                     name="checkIn"
//                     type="time"
//                     required
//                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                   />
//                 </div>
//                 <div className="space-y-1">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
//                     Clock Out Time
//                   </label>
//                   <input
//                     name="checkOut"
//                     type="time"
//                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                   />
//                 </div>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Status</label>
//                 <select
//                   name="status"
//                   defaultValue="present"
//                   required
//                   className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
//                 >
//                   <option value="present">Present</option>
//                   <option value="absent">Absent</option>
//                   <option value="late">Late</option>
//                   <option value="half_day">Half Day</option>
//                   <option value="on_leave">On Leave</option>
//                   <option value="holiday">Holiday</option>
//                   <option value="sick">Sick</option>
//                 </select>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Notes</label>
//                 <textarea
//                   name="notes"
//                   className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white h-20 resize-none"
//                 />
//               </div>

//               <button
//                 type="submit"
//                 disabled={manualAttendanceMutation.isPending}
//                 className="w-full py-3.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-bold text-sm shadow-xl flex items-center justify-center gap-2"
//               >
//                 {manualAttendanceMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
//                 RECORD LOG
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
//   UserCheck,
//   Plus,
//   AlertCircle,
//   Calendar,
//   Search,
//   Loader2,
//   Clock,
//   ChevronLeft,
//   ChevronRight,
//   MapPin,
//   Timer,
//   RefreshCw,
//   TrendingUp,
//   TimerReset,
// } from 'lucide-react';
// import { GlassCard } from '../components/ui/Cards';
// import { useBranch } from '../context/BranchContext';
// import {
//   useAttendanceList,
//   useCheckIn,
//   useCheckOut,
//   useManualAttendance,
// } from '../hooks/attendance';
// import { useStaffList } from '../hooks/staff';
// import toast from 'react-hot-toast';
// import { StaffMember } from '../services/staffService';
// import { formatMinutes, formatShiftTime } from '../utils/timeFormatter';

// function getPkDateString(date = new Date()) {
//   return new Intl.DateTimeFormat('en-CA', {
//     timeZone: 'Asia/Karachi',
//   }).format(date);
// }

// function formatPkDateTime(value?: string) {
//   if (!value) return '—';
//   const d = new Date(value);
//   if (Number.isNaN(d.getTime())) return '—';

//   return new Intl.DateTimeFormat('en-PK', {
//     timeZone: 'Asia/Karachi',
//     dateStyle: 'medium',
//     timeStyle: 'short',
//   }).format(d);
// }

// function addDaysToDateString(dateStr: string, days: number) {
//   const [year, month, day] = dateStr.split('-').map(Number);
//   const d = new Date(Date.UTC(year, month - 1, day));
//   d.setUTCDate(d.getUTCDate() + days);
//   return d.toISOString().slice(0, 10);
// }

// function toUtcMidnightIso(dateStr: string) {
//   return new Date(`${dateStr}T00:00:00.000Z`).toISOString();
// }

// function toPkTimeIso(dateStr: string, timeStr: string) {
//   return new Date(`${dateStr}T${timeStr}:00+05:00`).toISOString();
// }

// function resolveUserId(staff: StaffMember): string {
//   if (staff?.userId && typeof staff.userId === 'object') {
//     return staff.userId._id;
//   }
//   if (typeof staff?.userId === 'string') {
//     return staff.userId;
//   }
//   return '';
// }

// function resolveShiftInfo(staff: any, record: any) {
//   const recordShift =
//     record?.shiftSnapshot && typeof record.shiftSnapshot === 'object'
//       ? record.shiftSnapshot
//       : record?.shiftId && typeof record.shiftId === 'object'
//         ? record.shiftId
//         : null;

//   const staffShift =
//     staff?.currentShift?.shift && typeof staff.currentShift.shift === 'object'
//       ? staff.currentShift.shift
//       : null;

//   return recordShift || staffShift || null;
// }

// function resolveBranchLabel(branchId: any, selectedBranchName: string) {
//   if (!branchId) return selectedBranchName || 'Selected branch';
//   if (typeof branchId === 'string') return selectedBranchName || branchId;
//   return branchId?.name || branchId?._id || selectedBranchName || 'Selected branch';
// }

// const InfoRow = ({ label, value }: { label: string; value: string }) => (
//   <div className="flex justify-between text-xs font-medium gap-3">
//     <span className="text-gray-500 whitespace-nowrap">{label}</span>
//     <span className="text-gray-300 text-right break-words">{value}</span>
//   </div>
// );

// export const AttendanceView = () => {
//   const branchCtx = useBranch() as any;
//   const selectedBranchId = branchCtx.selectedBranchId as string | undefined;
//   const selectedBranchName = branchCtx.selectedBranchName as string | undefined;

//   const [selectedDate, setSelectedDate] = useState(() => getPkDateString());
//   const [searchTerm, setSearchTerm] = useState('');
//   const [showManualModal, setShowManualModal] = useState(false);
//   const [manualStaffId, setManualStaffId] = useState('');

//   const branchLocked = !!selectedBranchId && selectedBranchId !== 'all';

//   const { data: attendanceData, isLoading, refetch, isFetching } = useAttendanceList({
//     date: selectedDate,
//   });

//   const { data: staffData, isLoading: staffLoading } = useStaffList(
//     { limit: 100 },
//     branchLocked ? selectedBranchId : undefined,
//   );

//   const staffMembers = staffData?.staff || [];
//   const attendanceRecords = attendanceData?.attendance || [];

//   const checkInMutation = useCheckIn();
//   const checkOutMutation = useCheckOut();
//   const manualAttendanceMutation = useManualAttendance();

//   const recordByStaffId = useMemo(() => {
//     const map = new Map<string, any>();

//     for (const record of attendanceRecords) {
//       const staffObj =
//         record?.staffProfileId && typeof record.staffProfileId === 'object'
//           ? record.staffProfileId
//           : null;

//       const id =
//         staffObj?._id ||
//         (typeof record?.staffProfileId === 'string' ? record.staffProfileId : '');

//       if (id) map.set(id, record);
//     }

//     return map;
//   }, [attendanceRecords]);

//   const totals = useMemo(() => {
//     return attendanceRecords.reduce(
//       (acc, record) => {
//         acc.late += Number(record?.lateMinutes || 0);
//         acc.overtime += Number(record?.overtimeMinutes || 0);
//         acc.working += Number(record?.workingHours || 0);
//         return acc;
//       },
//       { late: 0, overtime: 0, working: 0 },
//     );
//   }, [attendanceRecords]);

//   const gridData = useMemo(() => {
//     const query = searchTerm.toLowerCase();

//     return staffMembers
//       .map((staff) => {
//         const record = recordByStaffId.get(staff._id) || null;
//         return { staff, record };
//       })
//       .filter(({ staff }) => {
//         const userObj =
//           staff?.userId && typeof staff.userId === 'object' ? staff.userId : undefined;

//         const name = (staff?.name || userObj?.name || '').toLowerCase();
//         const role = (staff?.role || userObj?.role || 'other').toLowerCase();

//         return name.includes(query) || role.includes(query);
//       });
//   }, [recordByStaffId, searchTerm, staffMembers]);

//   const handleCheckIn = async (staff: StaffMember) => {
//     try {
//       const userId = resolveUserId(staff);
//       if (!userId) {
//         toast.error('Missing user link for this staff member');
//         return;
//       }

//       await checkInMutation.mutateAsync({
//         staffProfileId: staff._id,
//         userId,
//         date: toUtcMidnightIso(selectedDate),
//         checkIn: new Date().toISOString(),
//         status: 'present',
//       });
//     } catch {
//       // toast handled in hook
//     }
//   };

//   const handleCheckOut = async (recordId: string) => {
//     try {
//       await checkOutMutation.mutateAsync({
//         id: recordId,
//         input: {
//           checkOutTime: new Date().toISOString(),
//         },
//       });
//     } catch {
//       // toast handled in hook
//     }
//   };

//   const handleManualSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     const fd = new FormData(e.currentTarget);

//     const staffId = String(fd.get('staffId') || '');
//     const date = String(fd.get('date') || '');
//     const checkInTime = String(fd.get('checkIn') || '');
//     const checkOutTime = String(fd.get('checkOut') || '');
//     const status = String(fd.get('status') || 'present') as any;
//     const notes = String(fd.get('notes') || '').trim() || undefined;

//     const selectedStaff = staffMembers.find((s) => s._id === staffId);
//     const userId = selectedStaff ? resolveUserId(selectedStaff) : '';

//     if (!staffId || !userId || !date || !checkInTime) {
//       toast.error('Please fill all required fields');
//       return;
//     }

//     try {
//       await manualAttendanceMutation.mutateAsync({
//         staffProfileId: staffId,
//         userId,
//         date: toUtcMidnightIso(date),
//         checkIn: toPkTimeIso(date, checkInTime),
//         checkOut: checkOutTime ? toPkTimeIso(date, checkOutTime) : undefined,
//         status,
//         notes,
//       });

//       setShowManualModal(false);
//       setManualStaffId('');
//       e.currentTarget.reset();
//     } catch {
//       // toast handled in hook
//     }
//   };

//   const handleCopiedNum = async (staff: StaffMember) => {
//     const phone =
//       (staff?.userId && typeof staff.userId === 'object' ? staff.userId.phone : '') ||
//       staff?.phone ||
//       '';

//     if (phone) {
//       await navigator.clipboard.writeText(phone);
//       toast.success(`Copied: ${phone}`);
//     }
//   };

//   const todayLabel = new Intl.DateTimeFormat('en-PK', {
//     timeZone: 'Asia/Karachi',
//     weekday: 'long',
//     month: 'short',
//     day: 'numeric',
//     year: 'numeric',
//   }).format(new Date(`${selectedDate}T00:00:00.000Z`));

//   return (
//     <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//         <div>
//           <h1 className="text-3xl font-black text-white tracking-tight">Attendance Center</h1>
//           <p className="text-gray-400 font-medium mt-1">
//             Branch-safe attendance tracking with shift timing, late minutes, and overtime.
//           </p>
//         </div>

//         <div className="flex gap-3">
//           <button
//             onClick={() => refetch()}
//             className="flex items-center px-5 py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-2xl transition-all font-bold text-sm"
//           >
//             <RefreshCw className={`w-5 h-5 mr-2 ${isFetching ? 'animate-spin' : ''}`} />
//             Refresh
//           </button>

//           <button
//             onClick={() => setShowManualModal(true)}
//             disabled={!branchLocked}
//             className="flex items-center px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl shadow-xl shadow-indigo-500/20 transition-all font-black text-sm uppercase tracking-widest"
//           >
//             <Plus className="w-5 h-5 mr-2" /> Manual Entry
//           </button>
//         </div>
//       </div>

//       {!branchLocked && (
//         <GlassCard className="p-4 border border-amber-400/20 bg-amber-400/10 text-amber-200">
//           Select one branch first. Attendance is branch-wise and cannot be mixed across branches.
//         </GlassCard>
//       )}

//       <GlassCard className="p-4 flex flex-col md:flex-row gap-4 items-center">
//         <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl">
//           <Calendar className="w-4 h-4 text-indigo-400" />
//           <input
//             type="date"
//             value={selectedDate}
//             onChange={(e) => setSelectedDate(e.target.value)}
//             className="bg-transparent text-white text-sm outline-none"
//           />
//         </div>

//         <div className="flex items-center gap-2">
//           <button
//             type="button"
//             onClick={() => setSelectedDate((prev) => addDaysToDateString(prev, -1))}
//             className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white"
//           >
//             <ChevronLeft className="w-5 h-5" />
//           </button>
//           <button
//             type="button"
//             onClick={() => setSelectedDate(getPkDateString())}
//             className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white text-xs font-bold uppercase tracking-wider"
//           >
//             Today
//           </button>
//           <button
//             type="button"
//             onClick={() => setSelectedDate((prev) => addDaysToDateString(prev, 1))}
//             className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white"
//           >
//             <ChevronRight className="w-5 h-5" />
//           </button>
//         </div>

//         <div className="flex-1 relative w-full">
//           <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
//           <input
//             type="text"
//             placeholder="Search staff by name or role..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500/50 transition-all"
//           />
//         </div>
//       </GlassCard>

//       <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Branch</p>
//               <p className="text-lg font-black text-white mt-1">
//                 {selectedBranchName || 'Selected branch'}
//               </p>
//             </div>
//             <div className="p-3 rounded-xl bg-indigo-500/10">
//               <MapPin className="w-6 h-6 text-indigo-400" />
//             </div>
//           </div>
//         </GlassCard>

//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Date</p>
//               <p className="text-lg font-black text-white mt-1">{todayLabel}</p>
//             </div>
//             <div className="p-3 rounded-xl bg-purple-500/10">
//               <Calendar className="w-6 h-6 text-purple-400" />
//             </div>
//           </div>
//         </GlassCard>

//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Late / OT</p>
//               <p className="text-lg font-black text-white mt-1">
//                 {formatMinutes(totals.late)} / {formatMinutes(totals.overtime)}
//               </p>
//             </div>
//             <div className="p-3 rounded-xl bg-amber-500/10">
//               <TimerReset className="w-6 h-6 text-amber-400" />
//             </div>
//           </div>
//         </GlassCard>

//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Working</p>
//               <p className="text-lg font-black text-white mt-1">{totals.working.toFixed(2)}h</p>
//             </div>
//             <div className="p-3 rounded-xl bg-emerald-500/10">
//               <TrendingUp className="w-6 h-6 text-emerald-400" />
//             </div>
//           </div>
//         </GlassCard>
//       </div>

//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//         {isLoading || staffLoading ? (
//           [...Array(6)].map((_, i) => (
//             <div key={i} className="h-56 rounded-3xl bg-white/5 animate-pulse" />
//           ))
//         ) : gridData.length === 0 ? (
//           <div className="col-span-full py-16 text-center rounded-3xl border border-white/10 bg-white/5">
//             <UserCheck className="w-12 h-12 text-gray-600 mx-auto mb-4" />
//             <p className="text-gray-400 font-semibold">No staff records found</p>
//             <p className="text-gray-600 text-sm mt-1">
//               {branchLocked
//                 ? 'No staff in this branch or no attendance for selected date.'
//                 : 'Select a branch first.'}
//             </p>
//           </div>
//         ) : (
//           gridData.map(({ staff, record }) => {
//             const userObj =
//               staff?.userId && typeof staff.userId === 'object' ? staff.userId : undefined;

//             const displayName = staff?.name || userObj?.name || 'Unknown';
//             const role = staff?.role || userObj?.role || 'other';
//             const shift = resolveShiftInfo(staff, record);

//             const hasCheckIn = !!record?.checkIn;
//             const hasCheckOut = !!record?.checkOut;
//             const branchLabel = resolveBranchLabel(
//               record?.branchId || staff?.branchId,
//               selectedBranchName || '',
//             );

//             return (
//               <GlassCard key={staff._id} className="p-6 relative flex flex-col justify-between">
//                 <div>
//                   <div className="flex justify-between items-start mb-3 gap-4">
//                     <div>
//                       <h3 className="font-bold text-white text-lg">{displayName}</h3>
//                       <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">
//                         {role}
//                       </p>
//                       {/* <p
//                         className="text-xs text-gray-400 uppercase font-bold tracking-wider cursor-pointer hover:text-indigo-400 active:scale-95 transition-all duration-150"
//                         title="Click to copy phone number"
//                         onClick={() => handleCopiedNum(staff)}
//                       >
//                         {userObj?.phone || staff?.phone || 'No Phone Number'}
//                       </p> */}
//                     </div>

//                     {record ? (
//                       <span
//                         className={`px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider ${
//                           record.status === 'present'
//                             ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
//                             : record.status === 'late'
//                               ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
//                               : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
//                         }`}
//                       >
//                         {record.status}
//                       </span>
//                     ) : (
//                       <span className="px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider bg-white/5 text-gray-500 border border-white/5">
//                         No Log
//                       </span>
//                     )}
//                   </div>

//                   <div className="space-y-2 my-4">
//                     <InfoRow
//                       label="Shift"
//                       value={shift?.name || shift?.shiftName || '—'}
//                     />
//                     <InfoRow
//                       label="Shift Time"
//                       value={shift ? formatShiftTime({ shiftSnapshot: shift }) : '—'}
//                     />
//                     <InfoRow
//                       label="Check In"
//                       value={record?.checkIn ? formatPkDateTime(record.checkIn) : '—'}
//                     />
//                     <InfoRow
//                       label="Check Out"
//                       value={record?.checkOut ? formatPkDateTime(record.checkOut) : '—'}
//                     />
//                     <InfoRow label="Late" value={formatMinutes(record?.lateMinutes ?? 0)} />
//                     <InfoRow
//                       label="Overtime"
//                       value={formatMinutes(record?.overtimeMinutes ?? 0)}
//                     />
//                     <InfoRow
//                       label="Gross Working"
//                       value={formatMinutes(record?.grossWorkingMinutes ?? 0)}
//                     />
//                     <InfoRow
//                       label="Net Working"
//                       value={formatMinutes(record?.netWorkingMinutes ?? 0)}
//                     />
//                     <InfoRow
//                       label="Working Hours"
//                       value={`${Number(record?.workingHours ?? 0).toFixed(2)}h`}
//                     />
//                     <InfoRow label="Branch" value={branchLabel} />
//                   </div>

//                   {shift && (
//                     <div className="mt-4 p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20">
//                       <div className="flex items-center gap-2 text-indigo-300 text-xs font-black uppercase tracking-widest mb-1">
//                         <Timer className="w-4 h-4" />
//                         Shift Snapshot
//                       </div>
//                       <p className="text-sm text-gray-300">
//                         Break: {shift.breakMinutes ?? 0} min • Grace: {shift.lateGraceMinutes ?? 0}{' '}
//                         min • OT starts after {shift.overtimeAllowedAfterMinutes ?? 0} min
//                       </p>
//                     </div>
//                   )}

//                   {record?.notes && (
//                     <div className="mt-4 p-3 rounded-2xl bg-white/5 border border-white/10">
//                       <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Notes</p>
//                       <p className="text-sm text-gray-300">{record.notes}</p>
//                     </div>
//                   )}
//                 </div>

//                 <div className="mt-4 pt-4 border-t border-white/5">
//                   {!record ? (
//                     <button
//                       onClick={() => handleCheckIn(staff)}
//                       disabled={checkInMutation.isPending || !branchLocked}
//                       className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
//                     >
//                       {checkInMutation.isPending ? (
//                         <Loader2 className="w-4 h-4 animate-spin" />
//                       ) : (
//                         <Clock className="w-4 h-4" />
//                       )}
//                       Clock In Present
//                     </button>
//                   ) : !hasCheckOut ? (
//                     <button
//                       onClick={() => handleCheckOut(record._id)}
//                       disabled={checkOutMutation.isPending}
//                       className="w-full py-2.5 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500 hover:text-white text-rose-400 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2"
//                     >
//                       {checkOutMutation.isPending ? (
//                         <Loader2 className="w-4 h-4 animate-spin" />
//                       ) : (
//                         <Clock className="w-4 h-4" />
//                       )}
//                       Clock Out
//                     </button>
//                   ) : (
//                     <div className="w-full py-2.5 bg-white/5 border border-white/5 rounded-xl text-center text-xs font-bold text-gray-500 uppercase tracking-widest">
//                       Shift Completed
//                     </div>
//                   )}
//                 </div>
//               </GlassCard>
//             );
//           })
//         )}
//       </div>

//       {showManualModal && (
//         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
//           <div
//             className="absolute inset-0 bg-black/80 backdrop-blur-sm"
//             onClick={() => setShowManualModal(false)}
//           />
//           <GlassCard className="relative w-full max-w-md p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto">
//             <div className="flex justify-between items-center mb-6">
//               <h2 className="text-xl font-black text-white">Manual Attendance Entry</h2>
//               <button
//                 onClick={() => setShowManualModal(false)}
//                 className="p-2 text-gray-500 hover:text-white transition-colors"
//               >
//                 <AlertCircle className="w-5 h-5" />
//               </button>
//             </div>

//             <form onSubmit={handleManualSubmit} className="space-y-4">
//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
//                   Staff Member
//                 </label>
//                 <select
//                   name="staffId"
//                   required
//                   value={manualStaffId}
//                   onChange={(e) => setManualStaffId(e.target.value)}
//                   className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
//                 >
//                   <option value="">Choose staff...</option>
//                   {staffMembers.map((s) => (
//                     <option key={s._id} value={s._id}>
//                       {s.name || (typeof s.userId === 'object' ? s.userId.name : 'Unknown')} (
//                       {s.role || (typeof s.userId === 'object' ? s.userId.role : 'other')})
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Date</label>
//                 <input
//                   name="date"
//                   type="date"
//                   required
//                   defaultValue={selectedDate}
//                   className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                 />
//               </div>

//               <div className="grid grid-cols-2 gap-4">
//                 <div className="space-y-1">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
//                     Clock In Time
//                   </label>
//                   <input
//                     name="checkIn"
//                     type="time"
//                     required
//                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                   />
//                 </div>
//                 <div className="space-y-1">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
//                     Clock Out Time
//                   </label>
//                   <input
//                     name="checkOut"
//                     type="time"
//                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                   />
//                 </div>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Status</label>
//                 <select
//                   name="status"
//                   defaultValue="present"
//                   required
//                   className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
//                 >
//                   <option value="present">Present</option>
//                   <option value="absent">Absent</option>
//                   <option value="late">Late</option>
//                   <option value="half_day">Half Day</option>
//                   <option value="on_leave">On Leave</option>
//                   <option value="holiday">Holiday</option>
//                   <option value="sick">Sick</option>
//                 </select>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Notes</label>
//                 <textarea
//                   name="notes"
//                   className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white h-20 resize-none"
//                 />
//               </div>

//               <button
//                 type="submit"
//                 disabled={manualAttendanceMutation.isPending}
//                 className="w-full py-3.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-bold text-sm shadow-xl flex items-center justify-center gap-2"
//               >
//                 {manualAttendanceMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
//                 RECORD LOG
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
//   UserCheck,
//   Plus,
//   AlertCircle,
//   Calendar,
//   Search,
//   Loader2,
//   Clock,
//   ChevronLeft,
//   ChevronRight,
//   MapPin,
//   Timer,
//   RefreshCw,
//   TrendingUp,
//   TimerReset,
// } from 'lucide-react';
// import { GlassCard } from '../components/ui/Cards';
// import { useBranch } from '../context/BranchContext';
// import {
//   useAttendanceList,
//   useCheckIn,
//   useCheckOut,
//   useManualAttendance,
// } from '../hooks/attendance';
// import { useStaffList } from '../hooks/staff';
// import toast from 'react-hot-toast';
// import { StaffMember } from '../services/staffService';
// import { formatMinutes, formatShiftTime, getShiftDisplayName } from '../utils/timeFormatter';

// function getPkDateString(date = new Date()) {
//   return new Intl.DateTimeFormat('en-CA', {
//     timeZone: 'Asia/Karachi',
//   }).format(date);
// }

// function formatPkDateTime(value?: string) {
//   if (!value) return '—';
//   const d = new Date(value);
//   if (Number.isNaN(d.getTime())) return '—';

//   return new Intl.DateTimeFormat('en-PK', {
//     timeZone: 'Asia/Karachi',
//     dateStyle: 'medium',
//     timeStyle: 'short',
//   }).format(d);
// }

// function addDaysToDateString(dateStr: string, days: number) {
//   const [year, month, day] = dateStr.split('-').map(Number);
//   const d = new Date(Date.UTC(year, month - 1, day));
//   d.setUTCDate(d.getUTCDate() + days);
//   return d.toISOString().slice(0, 10);
// }

// function toUtcMidnightIso(dateStr: string) {
//   return new Date(`${dateStr}T00:00:00.000Z`).toISOString();
// }

// function toPkTimeIso(dateStr: string, timeStr: string) {
//   return new Date(`${dateStr}T${timeStr}:00+05:00`).toISOString();
// }

// function resolveUserId(staff: StaffMember): string {
//   if (staff?.userId && typeof staff.userId === 'object') {
//     return staff.userId._id;
//   }
//   if (typeof staff?.userId === 'string') {
//     return staff.userId;
//   }
//   return '';
// }

// function resolveShiftInfo(staff: any, record: any) {
//   const attendanceShift =
//     record?.shiftSnapshot && typeof record.shiftSnapshot === 'object'
//       ? record.shiftSnapshot
//       : record?.shiftId && typeof record.shiftId === 'object'
//         ? record.shiftId
//         : null;

//   const staffShift =
//     staff?.currentShift?.shift && typeof staff.currentShift.shift === 'object'
//       ? staff.currentShift.shift
//       : null;

//   return attendanceShift || staffShift || null;
// }

// function resolveBranchLabel(branchId: any, selectedBranchName: string) {
//   if (!branchId) return selectedBranchName || 'Selected branch';
//   if (typeof branchId === 'string') return selectedBranchName || branchId;
//   return branchId?.name || branchId?._id || selectedBranchName || 'Selected branch';
// }

// const InfoRow = ({ label, value }: { label: string; value: string }) => (
//   <div className="flex justify-between text-xs font-medium gap-3">
//     <span className="text-gray-500 whitespace-nowrap">{label}</span>
//     <span className="text-gray-300 text-right break-words">{value}</span>
//   </div>
// );

// export const AttendanceView = () => {
//   const branchCtx = useBranch() as any;
//   const selectedBranchId = branchCtx.selectedBranchId as string | undefined;
//   const selectedBranchName = branchCtx.selectedBranchName as string | undefined;

//   const [selectedDate, setSelectedDate] = useState(() => getPkDateString());
//   const [searchTerm, setSearchTerm] = useState('');
//   const [showManualModal, setShowManualModal] = useState(false);
//   const [manualStaffId, setManualStaffId] = useState('');

//   const branchLocked = !!selectedBranchId && selectedBranchId !== 'all';

//   const { data: attendanceData, isLoading, refetch, isFetching } = useAttendanceList({
//     date: selectedDate,
//   });

//   const { data: staffData, isLoading: staffLoading } = useStaffList(
//     { limit: 100 },
//     branchLocked ? selectedBranchId : undefined,
//   );

//   const staffMembers = staffData?.staff || [];
//   const attendanceRecords = attendanceData?.attendance || [];

//   const checkInMutation = useCheckIn();
//   const checkOutMutation = useCheckOut();
//   const manualAttendanceMutation = useManualAttendance();

//   const recordByStaffId = useMemo(() => {
//     const map = new Map<string, any>();

//     for (const record of attendanceRecords) {
//       const staffObj =
//         record?.staffProfileId && typeof record.staffProfileId === 'object'
//           ? record.staffProfileId
//           : null;

//       const id =
//         staffObj?._id ||
//         (typeof record?.staffProfileId === 'string' ? record.staffProfileId : '');

//       if (id) map.set(id, record);
//     }

//     return map;
//   }, [attendanceRecords]);

//   const totals = useMemo(() => {
//     return attendanceRecords.reduce(
//       (acc, record) => {
//         acc.late += Number(record?.lateMinutes || 0);
//         acc.overtime += Number(record?.overtimeMinutes || 0);
//         acc.working += Number(record?.workingHours || 0);
//         return acc;
//       },
//       { late: 0, overtime: 0, working: 0 },
//     );
//   }, [attendanceRecords]);

//   const gridData = useMemo(() => {
//     const query = searchTerm.toLowerCase();

//     return staffMembers
//       .map((staff) => {
//         const record = recordByStaffId.get(staff._id) || null;
//         return { staff, record };
//       })
//       .filter(({ staff }) => {
//         const userObj =
//           staff?.userId && typeof staff.userId === 'object' ? staff.userId : undefined;

//         const name = (staff?.name || userObj?.name || '').toLowerCase();
//         const role = (staff?.role || userObj?.role || 'other').toLowerCase();

//         return name.includes(query) || role.includes(query);
//       });
//   }, [recordByStaffId, searchTerm, staffMembers]);

//   const handleCheckIn = async (staff: StaffMember) => {
//     try {
//       const userId = resolveUserId(staff);
//       if (!userId) {
//         toast.error('Missing user link for this staff member');
//         return;
//       }

//       await checkInMutation.mutateAsync({
//         staffProfileId: staff._id,
//         userId,
//         date: toUtcMidnightIso(selectedDate),
//         checkIn: new Date().toISOString(),
//         status: 'present',
//       });
//     } catch {
//       // toast handled in hook
//     }
//   };

//   const handleCheckOut = async (recordId: string) => {
//     try {
//       await checkOutMutation.mutateAsync({
//         id: recordId,
//         input: {
//           checkOutTime: new Date().toISOString(),
//         },
//       });
//     } catch {
//       // toast handled in hook
//     }
//   };

//   const handleManualSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     const fd = new FormData(e.currentTarget);

//     const staffId = String(fd.get('staffId') || '');
//     const date = String(fd.get('date') || '');
//     const checkInTime = String(fd.get('checkIn') || '');
//     const checkOutTime = String(fd.get('checkOut') || '');
//     const status = String(fd.get('status') || 'present') as any;
//     const notes = String(fd.get('notes') || '').trim() || undefined;

//     const selectedStaff = staffMembers.find((s) => s._id === staffId);
//     const userId = selectedStaff ? resolveUserId(selectedStaff) : '';

//     if (!staffId || !userId || !date || !checkInTime) {
//       toast.error('Please fill all required fields');
//       return;
//     }

//     try {
//       await manualAttendanceMutation.mutateAsync({
//         staffProfileId: staffId,
//         userId,
//         date: toUtcMidnightIso(date),
//         checkIn: toPkTimeIso(date, checkInTime),
//         checkOut: checkOutTime ? toPkTimeIso(date, checkOutTime) : undefined,
//         status,
//         notes,
//       });

//       setShowManualModal(false);
//       setManualStaffId('');
//       e.currentTarget.reset();
//     } catch {
//       // toast handled in hook
//     }
//   };

//   const todayLabel = new Intl.DateTimeFormat('en-PK', {
//     timeZone: 'Asia/Karachi',
//     weekday: 'long',
//     month: 'short',
//     day: 'numeric',
//     year: 'numeric',
//   }).format(new Date(`${selectedDate}T00:00:00.000Z`));

//   return (
//     <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//         <div>
//           <h1 className="text-3xl font-black text-white tracking-tight">Attendance Center</h1>
//           <p className="text-gray-400 font-medium mt-1">
//             Branch-safe attendance tracking with shift timing, late minutes, and overtime.
//           </p>
//         </div>

//         <div className="flex gap-3">
//           <button
//             onClick={() => refetch()}
//             className="flex items-center px-5 py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-2xl transition-all font-bold text-sm"
//           >
//             <RefreshCw className={`w-5 h-5 mr-2 ${isFetching ? 'animate-spin' : ''}`} />
//             Refresh
//           </button>

//           <button
//             onClick={() => setShowManualModal(true)}
//             disabled={!branchLocked}
//             className="flex items-center px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl shadow-xl shadow-indigo-500/20 transition-all font-black text-sm uppercase tracking-widest"
//           >
//             <Plus className="w-5 h-5 mr-2" /> Manual Entry
//           </button>
//         </div>
//       </div>

//       {!branchLocked && (
//         <GlassCard className="p-4 border border-amber-400/20 bg-amber-400/10 text-amber-200">
//           Select one branch first. Attendance is branch-wise and cannot be mixed across branches.
//         </GlassCard>
//       )}

//       <GlassCard className="p-4 flex flex-col md:flex-row gap-4 items-center">
//         <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl">
//           <Calendar className="w-4 h-4 text-indigo-400" />
//           <input
//             type="date"
//             value={selectedDate}
//             onChange={(e) => setSelectedDate(e.target.value)}
//             className="bg-transparent text-white text-sm outline-none"
//           />
//         </div>

//         <div className="flex items-center gap-2">
//           <button
//             type="button"
//             onClick={() => setSelectedDate((prev) => addDaysToDateString(prev, -1))}
//             className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white"
//           >
//             <ChevronLeft className="w-5 h-5" />
//           </button>
//           <button
//             type="button"
//             onClick={() => setSelectedDate(getPkDateString())}
//             className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white text-xs font-bold uppercase tracking-wider"
//           >
//             Today
//           </button>
//           <button
//             type="button"
//             onClick={() => setSelectedDate((prev) => addDaysToDateString(prev, 1))}
//             className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white"
//           >
//             <ChevronRight className="w-5 h-5" />
//           </button>
//         </div>

//         <div className="flex-1 relative w-full">
//           <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
//           <input
//             type="text"
//             placeholder="Search staff by name or role..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500/50 transition-all"
//           />
//         </div>
//       </GlassCard>

//       <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Branch</p>
//               <p className="text-lg font-black text-white mt-1">
//                 {selectedBranchName || 'Selected branch'}
//               </p>
//             </div>
//             <div className="p-3 rounded-xl bg-indigo-500/10">
//               <MapPin className="w-6 h-6 text-indigo-400" />
//             </div>
//           </div>
//         </GlassCard>

//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Date</p>
//               <p className="text-lg font-black text-white mt-1">{todayLabel}</p>
//             </div>
//             <div className="p-3 rounded-xl bg-purple-500/10">
//               <Calendar className="w-6 h-6 text-purple-400" />
//             </div>
//           </div>
//         </GlassCard>

//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Late / OT</p>
//               <p className="text-lg font-black text-white mt-1">
//                 {formatMinutes(totals.late)} / {formatMinutes(totals.overtime)}
//               </p>
//             </div>
//             <div className="p-3 rounded-xl bg-amber-500/10">
//               <TimerReset className="w-6 h-6 text-amber-400" />
//             </div>
//           </div>
//         </GlassCard>

//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Working</p>
//               <p className="text-lg font-black text-white mt-1">{totals.working.toFixed(2)}h</p>
//             </div>
//             <div className="p-3 rounded-xl bg-emerald-500/10">
//               <TrendingUp className="w-6 h-6 text-emerald-400" />
//             </div>
//           </div>
//         </GlassCard>
//       </div>

//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//         {isLoading || staffLoading ? (
//           [...Array(6)].map((_, i) => (
//             <div key={i} className="h-56 rounded-3xl bg-white/5 animate-pulse" />
//           ))
//         ) : gridData.length === 0 ? (
//           <div className="col-span-full py-16 text-center rounded-3xl border border-white/10 bg-white/5">
//             <UserCheck className="w-12 h-12 text-gray-600 mx-auto mb-4" />
//             <p className="text-gray-400 font-semibold">No staff records found</p>
//             <p className="text-gray-600 text-sm mt-1">
//               {branchLocked
//                 ? 'No staff in this branch or no attendance for selected date.'
//                 : 'Select a branch first.'}
//             </p>
//           </div>
//         ) : (
//           gridData.map(({ staff, record }) => {
//             const userObj =
//               staff?.userId && typeof staff.userId === 'object' ? staff.userId : undefined;

//             const displayName = staff?.name || userObj?.name || 'Unknown';
//             const role = staff?.role || userObj?.role || 'other';
//             const shift = resolveShiftInfo(staff, record);

//             const hasCheckOut = !!record?.checkOut;
//             const branchLabel = resolveBranchLabel(
//               record?.branchId || staff?.branchId,
//               selectedBranchName || '',
//             );

//             return (
//               <GlassCard key={staff._id} className="p-6 relative flex flex-col justify-between">
//                 <div>
//                   <div className="flex justify-between items-start mb-3 gap-4">
//                     <div>
//                       <h3 className="font-bold text-white text-lg">{displayName}</h3>
//                       <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">
//                         {role}
//                       </p>
//                     </div>

//                     {record ? (
//                       <span
//                         className={`px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider ${
//                           record.status === 'present'
//                             ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
//                             : record.status === 'late'
//                               ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
//                               : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
//                         }`}
//                       >
//                         {record.status}
//                       </span>
//                     ) : (
//                       <span className="px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider bg-white/5 text-gray-500 border border-white/5">
//                         No Log
//                       </span>
//                     )}
//                   </div>

//                   <div className="space-y-2 my-4">
//                     <InfoRow label="Shift" value={getShiftDisplayName(shift)} />
//                     <InfoRow
//                       label="Shift Time"
//                       value={shift ? formatShiftTime(shift) : '—'}
//                     />
//                     <InfoRow
//                       label="Check In"
//                       value={record?.checkIn ? formatPkDateTime(record.checkIn) : '—'}
//                     />
//                     <InfoRow
//                       label="Check Out"
//                       value={record?.checkOut ? formatPkDateTime(record.checkOut) : '—'}
//                     />
//                     <InfoRow label="Late" value={formatMinutes(record?.lateMinutes ?? 0)} />
//                     <InfoRow
//                       label="Overtime"
//                       value={formatMinutes(record?.overtimeMinutes ?? 0)}
//                     />
//                     <InfoRow
//                       label="Gross Working"
//                       value={formatMinutes(record?.grossWorkingMinutes ?? 0)}
//                     />
//                     <InfoRow
//                       label="Net Working"
//                       value={formatMinutes(record?.netWorkingMinutes ?? 0)}
//                     />
//                     <InfoRow
//                       label="Working Hours"
//                       value={`${Number(record?.workingHours ?? 0).toFixed(2)}h`}
//                     />
//                     <InfoRow label="Branch" value={branchLabel} />
//                   </div>

//                   {shift && (
//                     <div className="mt-4 p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20">
//                       <div className="flex items-center gap-2 text-indigo-300 text-xs font-black uppercase tracking-widest mb-1">
//                         <Timer className="w-4 h-4" />
//                         Shift Snapshot
//                       </div>
//                       <p className="text-sm text-gray-300">
//                         Break: {shift.breakMinutes ?? 0} min • Grace: {shift.lateGraceMinutes ?? 0}{' '}
//                         min • OT starts after {shift.overtimeAllowedAfterMinutes ?? 0} min
//                       </p>
//                     </div>
//                   )}

//                   {record?.notes && (
//                     <div className="mt-4 p-3 rounded-2xl bg-white/5 border border-white/10">
//                       <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Notes</p>
//                       <p className="text-sm text-gray-300">{record.notes}</p>
//                     </div>
//                   )}
//                 </div>

//                 <div className="mt-4 pt-4 border-t border-white/5">
//                   {!record ? (
//                     <button
//                       onClick={() => handleCheckIn(staff)}
//                       disabled={checkInMutation.isPending || !branchLocked}
//                       className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
//                     >
//                       {checkInMutation.isPending ? (
//                         <Loader2 className="w-4 h-4 animate-spin" />
//                       ) : (
//                         <Clock className="w-4 h-4" />
//                       )}
//                       Clock In Present
//                     </button>
//                   ) : !hasCheckOut ? (
//                     <button
//                       onClick={() => handleCheckOut(record._id)}
//                       disabled={checkOutMutation.isPending}
//                       className="w-full py-2.5 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500 hover:text-white text-rose-400 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2"
//                     >
//                       {checkOutMutation.isPending ? (
//                         <Loader2 className="w-4 h-4 animate-spin" />
//                       ) : (
//                         <Clock className="w-4 h-4" />
//                       )}
//                       Clock Out
//                     </button>
//                   ) : (
//                     <div className="w-full py-2.5 bg-white/5 border border-white/5 rounded-xl text-center text-xs font-bold text-gray-500 uppercase tracking-widest">
//                       Shift Completed
//                     </div>
//                   )}
//                 </div>
//               </GlassCard>
//             );
//           })
//         )}
//       </div>

//       {showManualModal && (
//         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
//           <div
//             className="absolute inset-0 bg-black/80 backdrop-blur-sm"
//             onClick={() => setShowManualModal(false)}
//           />
//           <GlassCard className="relative w-full max-w-md p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto">
//             <div className="flex justify-between items-center mb-6">
//               <h2 className="text-xl font-black text-white">Manual Attendance Entry</h2>
//               <button
//                 onClick={() => setShowManualModal(false)}
//                 className="p-2 text-gray-500 hover:text-white transition-colors"
//               >
//                 <AlertCircle className="w-5 h-5" />
//               </button>
//             </div>

//             <form onSubmit={handleManualSubmit} className="space-y-4">
//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
//                   Staff Member
//                 </label>
//                 <select
//                   name="staffId"
//                   required
//                   value={manualStaffId}
//                   onChange={(e) => setManualStaffId(e.target.value)}
//                   className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
//                 >
//                   <option value="">Choose staff...</option>
//                   {staffMembers.map((s) => (
//                     <option key={s._id} value={s._id}>
//                       {s.name || (typeof s.userId === 'object' ? s.userId.name : 'Unknown')} (
//                       {s.role || (typeof s.userId === 'object' ? s.userId.role : 'other')})
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Date</label>
//                 <input
//                   name="date"
//                   type="date"
//                   required
//                   defaultValue={selectedDate}
//                   className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                 />
//               </div>

//               <div className="grid grid-cols-2 gap-4">
//                 <div className="space-y-1">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
//                     Clock In Time
//                   </label>
//                   <input
//                     name="checkIn"
//                     type="time"
//                     required
//                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                   />
//                 </div>
//                 <div className="space-y-1">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
//                     Clock Out Time
//                   </label>
//                   <input
//                     name="checkOut"
//                     type="time"
//                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                   />
//                 </div>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Status</label>
//                 <select
//                   name="status"
//                   defaultValue="present"
//                   required
//                   className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
//                 >
//                   <option value="present">Present</option>
//                   <option value="absent">Absent</option>
//                   <option value="late">Late</option>
//                   <option value="half_day">Half Day</option>
//                   <option value="on_leave">On Leave</option>
//                   <option value="holiday">Holiday</option>
//                   <option value="sick">Sick</option>
//                 </select>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Notes</label>
//                 <textarea
//                   name="notes"
//                   className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white h-20 resize-none"
//                 />
//               </div>

//               <button
//                 type="submit"
//                 disabled={manualAttendanceMutation.isPending}
//                 className="w-full py-3.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-bold text-sm shadow-xl flex items-center justify-center gap-2"
//               >
//                 {manualAttendanceMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
//                 RECORD LOG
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
//   UserCheck,
//   Plus,
//   AlertCircle,
//   Calendar,
//   Search,
//   Loader2,
//   Clock,
//   ChevronLeft,
//   ChevronRight,
//   MapPin,
//   Timer,
//   RefreshCw,
//   TrendingUp,
//   TimerReset,
// } from 'lucide-react';
// import { GlassCard } from '../components/ui/Cards';
// import { useBranch } from '../context/BranchContext';
// import {
//   useAttendanceList,
//   useCheckIn,
//   useCheckOut,
//   useManualAttendance,
// } from '../hooks/attendance';
// import { useStaffList } from '../hooks/staff';
// import toast from 'react-hot-toast';
// import { StaffMember } from '../services/staffService';
// import { formatMinutes, formatShiftTime, getShiftDisplayName } from '../utils/timeFormatter';

// function getPkDateString(date = new Date()) {
//   return new Intl.DateTimeFormat('en-CA', {
//     timeZone: 'Asia/Karachi',
//   }).format(date);
// }

// function formatPkDateTime(value?: string) {
//   if (!value) return '—';
//   const d = new Date(value);
//   if (Number.isNaN(d.getTime())) return '—';

//   return new Intl.DateTimeFormat('en-PK', {
//     timeZone: 'Asia/Karachi',
//     dateStyle: 'medium',
//     timeStyle: 'short',
//   }).format(d);
// }

// function addDaysToDateString(dateStr: string, days: number) {
//   const [year, month, day] = dateStr.split('-').map(Number);
//   const d = new Date(Date.UTC(year, month - 1, day));
//   d.setUTCDate(d.getUTCDate() + days);
//   return d.toISOString().slice(0, 10);
// }

// function toUtcMidnightIso(dateStr: string) {
//   return new Date(`${dateStr}T00:00:00.000Z`).toISOString();
// }

// function toPkTimeIso(dateStr: string, timeStr: string) {
//   return new Date(`${dateStr}T${timeStr}:00+05:00`).toISOString();
// }

// function resolveUserId(staff: StaffMember): string {
//   if (staff?.userId && typeof staff.userId === 'object') {
//     return staff.userId._id;
//   }
//   if (typeof staff?.userId === 'string') {
//     return staff.userId;
//   }
//   return '';
// }

// function resolveShiftInfo(staff: any, record: any) {
//   const attendanceShift =
//     record?.shiftSnapshot && typeof record.shiftSnapshot === 'object'
//       ? record.shiftSnapshot
//       : record?.shiftId && typeof record.shiftId === 'object'
//         ? record.shiftId
//         : null;

//   const staffShift =
//     staff?.currentShift?.shift && typeof staff.currentShift.shift === 'object'
//       ? staff.currentShift.shift
//       : staff?.currentShift?.shiftId && typeof staff.currentShift.shiftId === 'object'
//         ? staff.currentShift.shiftId
//         : null;

//   return attendanceShift || staffShift || null;
// }

// function resolveBranchLabel(branchId: any, selectedBranchName: string) {
//   if (!branchId) return selectedBranchName || 'Selected branch';
//   if (typeof branchId === 'string') return selectedBranchName || branchId;
//   return branchId?.name || branchId?._id || selectedBranchName || 'Selected branch';
// }

// const InfoRow = ({ label, value }: { label: string; value: string }) => (
//   <div className="flex justify-between text-xs font-medium gap-3">
//     <span className="text-gray-500 whitespace-nowrap">{label}</span>
//     <span className="text-gray-300 text-right break-words">{value}</span>
//   </div>
// );

// export const AttendanceView = () => {
//   const branchCtx = useBranch() as any;
//   const selectedBranchId = branchCtx.selectedBranchId as string | undefined;
//   const selectedBranchName = branchCtx.selectedBranchName as string | undefined;

//   const [selectedDate, setSelectedDate] = useState(() => getPkDateString());
//   const [searchTerm, setSearchTerm] = useState('');
//   const [showManualModal, setShowManualModal] = useState(false);
//   const [manualStaffId, setManualStaffId] = useState('');

//   const branchLocked = !!selectedBranchId && selectedBranchId !== 'all';

//   const { data: attendanceData, isLoading, refetch, isFetching } = useAttendanceList({
//     date: selectedDate,
//   });

//   const { data: staffData, isLoading: staffLoading } = useStaffList(
//     { limit: 100 },
//     branchLocked ? selectedBranchId : undefined,
//   );

//   const staffMembers = staffData?.staff || [];
//   const attendanceRecords = attendanceData?.attendance || [];

//   const checkInMutation = useCheckIn();
//   const checkOutMutation = useCheckOut();
//   const manualAttendanceMutation = useManualAttendance();

//   const recordByStaffId = useMemo(() => {
//     const map = new Map<string, any>();

//     for (const record of attendanceRecords) {
//       const staffObj =
//         record?.staffProfileId && typeof record.staffProfileId === 'object'
//           ? record.staffProfileId
//           : null;

//       const id =
//         staffObj?._id ||
//         (typeof record?.staffProfileId === 'string' ? record.staffProfileId : '');

//       if (id) map.set(id, record);
//     }

//     return map;
//   }, [attendanceRecords]);

//   const totals = useMemo(() => {
//     return attendanceRecords.reduce(
//       (acc, record) => {
//         acc.late += Number(record?.lateMinutes || 0);
//         acc.overtime += Number(record?.overtimeMinutes || 0);
//         acc.working += Number(record?.workingHours || 0);
//         return acc;
//       },
//       { late: 0, overtime: 0, working: 0 },
//     );
//   }, [attendanceRecords]);

//   const gridData = useMemo(() => {
//     const query = searchTerm.toLowerCase();

//     return staffMembers
//       .map((staff) => {
//         const record = recordByStaffId.get(staff._id) || null;
//         const shift = resolveShiftInfo(staff, record);

//         return { staff, record, shift };
//       })
//       .filter(({ staff }) => {
//         const userObj =
//           staff?.userId && typeof staff.userId === 'object' ? staff.userId : undefined;

//         const name = (staff?.name || userObj?.name || '').toLowerCase();
//         const role = (staff?.role || userObj?.role || 'other').toLowerCase();

//         return name.includes(query) || role.includes(query);
//       });
//   }, [recordByStaffId, searchTerm, staffMembers]);

//   const handleCheckIn = async (staff: StaffMember, shift: any) => {
//     try {
//       if (!shift) {
//         toast.error('No shift assigned for this staff member');
//         return;
//       }

//       const userId = resolveUserId(staff);
//       if (!userId) {
//         toast.error('Missing user link for this staff member');
//         return;
//       }

//       await checkInMutation.mutateAsync({
//         staffProfileId: staff._id,
//         userId,
//         date: toUtcMidnightIso(selectedDate),
//         checkIn: new Date().toISOString(),
//         status: 'present',
//       });
//     } catch {
//       // toast handled in hook
//     }
//   };

//   const handleCheckOut = async (recordId: string) => {
//     try {
//       await checkOutMutation.mutateAsync({
//         id: recordId,
//         input: {
//           checkOutTime: new Date().toISOString(),
//         },
//       });
//     } catch {
//       // toast handled in hook
//     }
//   };

//   const handleManualSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     const fd = new FormData(e.currentTarget);

//     const staffId = String(fd.get('staffId') || '');
//     const date = String(fd.get('date') || '');
//     const checkInTime = String(fd.get('checkIn') || '');
//     const checkOutTime = String(fd.get('checkOut') || '');
//     const status = String(fd.get('status') || 'present') as any;
//     const notes = String(fd.get('notes') || '').trim() || undefined;

//     const selectedStaff = staffMembers.find((s) => s._id === staffId);
//     const userId = selectedStaff ? resolveUserId(selectedStaff) : '';

//     if (!staffId || !userId || !date || !checkInTime) {
//       toast.error('Please fill all required fields');
//       return;
//     }

//     try {
//       await manualAttendanceMutation.mutateAsync({
//         staffProfileId: staffId,
//         userId,
//         date: toUtcMidnightIso(date),
//         checkIn: toPkTimeIso(date, checkInTime),
//         checkOut: checkOutTime ? toPkTimeIso(date, checkOutTime) : undefined,
//         status,
//         notes,
//       });

//       setShowManualModal(false);
//       setManualStaffId('');
//       e.currentTarget.reset();
//     } catch {
//       // toast handled in hook
//     }
//   };

//   const todayLabel = new Intl.DateTimeFormat('en-PK', {
//     timeZone: 'Asia/Karachi',
//     weekday: 'long',
//     month: 'short',
//     day: 'numeric',
//     year: 'numeric',
//   }).format(new Date(`${selectedDate}T00:00:00.000Z`));

//   return (
//     <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//         <div>
//           <h1 className="text-3xl font-black text-white tracking-tight">Attendance Center</h1>
//           <p className="text-gray-400 font-medium mt-1">
//             Branch-safe attendance tracking with shift timing, late minutes, and overtime.
//           </p>
//         </div>

//         <div className="flex gap-3">
//           <button
//             onClick={() => refetch()}
//             className="flex items-center px-5 py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-2xl transition-all font-bold text-sm"
//           >
//             <RefreshCw className={`w-5 h-5 mr-2 ${isFetching ? 'animate-spin' : ''}`} />
//             Refresh
//           </button>

//           <button
//             onClick={() => setShowManualModal(true)}
//             disabled={!branchLocked}
//             className="flex items-center px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl shadow-xl shadow-indigo-500/20 transition-all font-black text-sm uppercase tracking-widest"
//           >
//             <Plus className="w-5 h-5 mr-2" /> Manual Entry
//           </button>
//         </div>
//       </div>

//       {!branchLocked && (
//         <GlassCard className="p-4 border border-amber-400/20 bg-amber-400/10 text-amber-200">
//           Select one branch first. Attendance is branch-wise and cannot be mixed across branches.
//         </GlassCard>
//       )}

//       <GlassCard className="p-4 flex flex-col md:flex-row gap-4 items-center">
//         <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl">
//           <Calendar className="w-4 h-4 text-indigo-400" />
//           <input
//             type="date"
//             value={selectedDate}
//             onChange={(e) => setSelectedDate(e.target.value)}
//             className="bg-transparent text-white text-sm outline-none"
//           />
//         </div>

//         <div className="flex items-center gap-2">
//           <button
//             type="button"
//             onClick={() => setSelectedDate((prev) => addDaysToDateString(prev, -1))}
//             className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white"
//           >
//             <ChevronLeft className="w-5 h-5" />
//           </button>
//           <button
//             type="button"
//             onClick={() => setSelectedDate(getPkDateString())}
//             className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white text-xs font-bold uppercase tracking-wider"
//           >
//             Today
//           </button>
//           <button
//             type="button"
//             onClick={() => setSelectedDate((prev) => addDaysToDateString(prev, 1))}
//             className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white"
//           >
//             <ChevronRight className="w-5 h-5" />
//           </button>
//         </div>

//         <div className="flex-1 relative w-full">
//           <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
//           <input
//             type="text"
//             placeholder="Search staff by name or role..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500/50 transition-all"
//           />
//         </div>
//       </GlassCard>

//       <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Branch</p>
//               <p className="text-lg font-black text-white mt-1">
//                 {selectedBranchName || 'Selected branch'}
//               </p>
//             </div>
//             <div className="p-3 rounded-xl bg-indigo-500/10">
//               <MapPin className="w-6 h-6 text-indigo-400" />
//             </div>
//           </div>
//         </GlassCard>

//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Date</p>
//               <p className="text-lg font-black text-white mt-1">{todayLabel}</p>
//             </div>
//             <div className="p-3 rounded-xl bg-purple-500/10">
//               <Calendar className="w-6 h-6 text-purple-400" />
//             </div>
//           </div>
//         </GlassCard>

//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Late / OT</p>
//               <p className="text-lg font-black text-white mt-1">
//                 {formatMinutes(totals.late)} / {formatMinutes(totals.overtime)}
//               </p>
//             </div>
//             <div className="p-3 rounded-xl bg-amber-500/10">
//               <TimerReset className="w-6 h-6 text-amber-400" />
//             </div>
//           </div>
//         </GlassCard>

//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Working</p>
//               <p className="text-lg font-black text-white mt-1">{totals.working.toFixed(2)}h</p>
//             </div>
//             <div className="p-3 rounded-xl bg-emerald-500/10">
//               <TrendingUp className="w-6 h-6 text-emerald-400" />
//             </div>
//           </div>
//         </GlassCard>
//       </div>

//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//         {isLoading || staffLoading ? (
//           [...Array(6)].map((_, i) => (
//             <div key={i} className="h-56 rounded-3xl bg-white/5 animate-pulse" />
//           ))
//         ) : gridData.length === 0 ? (
//           <div className="col-span-full py-16 text-center rounded-3xl border border-white/10 bg-white/5">
//             <UserCheck className="w-12 h-12 text-gray-600 mx-auto mb-4" />
//             <p className="text-gray-400 font-semibold">No staff records found</p>
//             <p className="text-gray-600 text-sm mt-1">
//               {branchLocked
//                 ? 'No staff in this branch or no attendance for selected date.'
//                 : 'Select a branch first.'}
//             </p>
//           </div>
//         ) : (
//           gridData.map(({ staff, record, shift }) => {
//             const userObj =
//               staff?.userId && typeof staff.userId === 'object' ? staff.userId : undefined;

//             const displayName = staff?.name || userObj?.name || 'Unknown';
//             const role = staff?.role || userObj?.role || 'other';

//             const hasShift = !!shift;
//             const hasCheckIn = !!record?.checkIn;
//             const hasCheckOut = !!record?.checkOut;
//             const branchLabel = resolveBranchLabel(
//               record?.branchId || staff?.branchId,
//               selectedBranchName || '',
//             );

//             return (
//               <GlassCard key={staff._id} className="p-6 relative flex flex-col justify-between">
//                 <div>
//                   <div className="flex justify-between items-start mb-3 gap-4">
//                     <div>
//                       <h3 className="font-bold text-white text-lg">{displayName}</h3>
//                       <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">
//                         {role}
//                       </p>
//                     </div>

//                     {record ? (
//                       <span
//                         className={`px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider ${
//                           record.status === 'present'
//                             ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
//                             : record.status === 'late'
//                               ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
//                               : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
//                         }`}
//                       >
//                         {record.status}
//                       </span>
//                     ) : (
//                       <span className="px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider bg-white/5 text-gray-500 border border-white/5">
//                         No Log
//                       </span>
//                     )}
//                   </div>

//                   <div className="space-y-2 my-4">
//                     <InfoRow label="Shift" value={getShiftDisplayName(shift)} />
//                     <InfoRow label="Shift Time" value={shift ? formatShiftTime(shift) : '—'} />
//                     <InfoRow
//                       label="Check In"
//                       value={record?.checkIn ? formatPkDateTime(record.checkIn) : '—'}
//                     />
//                     <InfoRow
//                       label="Check Out"
//                       value={record?.checkOut ? formatPkDateTime(record.checkOut) : '—'}
//                     />
//                     <InfoRow label="Late" value={formatMinutes(record?.lateMinutes ?? 0)} />
//                     <InfoRow label="Overtime" value={formatMinutes(record?.overtimeMinutes ?? 0)} />
//                     <InfoRow
//                       label="Gross Working"
//                       value={formatMinutes(record?.grossWorkingMinutes ?? 0)}
//                     />
//                     <InfoRow
//                       label="Net Working"
//                       value={formatMinutes(record?.netWorkingMinutes ?? 0)}
//                     />
//                     <InfoRow
//                       label="Working Hours"
//                       value={`${Number(record?.workingHours ?? 0).toFixed(2)}h`}
//                     />
//                     <InfoRow label="Branch" value={branchLabel} />
//                   </div>

//                   {shift && (
//                     <div className="mt-4 p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20">
//                       <div className="flex items-center gap-2 text-indigo-300 text-xs font-black uppercase tracking-widest mb-1">
//                         <Timer className="w-4 h-4" />
//                         Shift Snapshot
//                       </div>
//                       <p className="text-sm text-gray-300">
//                         Break: {shift.breakMinutes ?? 0} min • Grace: {shift.lateGraceMinutes ?? 0}{' '}
//                         min • OT starts after {shift.overtimeAllowedAfterMinutes ?? 0} min
//                       </p>
//                     </div>
//                   )}

//                   {!hasShift && (
//                     <div className="mt-4 p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20">
//                       <p className="text-sm text-rose-300 font-semibold">
//                         No shift assigned. Check-in is blocked.
//                       </p>
//                     </div>
//                   )}

//                   {record?.notes && (
//                     <div className="mt-4 p-3 rounded-2xl bg-white/5 border border-white/10">
//                       <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Notes</p>
//                       <p className="text-sm text-gray-300">{record.notes}</p>
//                     </div>
//                   )}
//                 </div>

//                 <div className="mt-4 pt-4 border-t border-white/5">
//                   {!hasShift ? (
//                     <div className="w-full py-2.5 bg-white/5 border border-white/5 rounded-xl text-center text-xs font-bold text-gray-500 uppercase tracking-widest">
//                       Shift Required
//                     </div>
//                   ) : !record ? (
//                     <button
//                       onClick={() => handleCheckIn(staff, shift)}
//                       disabled={checkInMutation.isPending || !branchLocked}
//                       className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
//                     >
//                       {checkInMutation.isPending ? (
//                         <Loader2 className="w-4 h-4 animate-spin" />
//                       ) : (
//                         <Clock className="w-4 h-4" />
//                       )}
//                       Clock In Present
//                     </button>
//                   ) : hasCheckIn && !hasCheckOut ? (
//                     <button
//                       onClick={() => handleCheckOut(record._id)}
//                       disabled={checkOutMutation.isPending}
//                       className="w-full py-2.5 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500 hover:text-white text-rose-400 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2"
//                     >
//                       {checkOutMutation.isPending ? (
//                         <Loader2 className="w-4 h-4 animate-spin" />
//                       ) : (
//                         <Clock className="w-4 h-4" />
//                       )}
//                       Clock Out
//                     </button>
//                   ) : (
//                     <div className="w-full py-2.5 bg-white/5 border border-white/5 rounded-xl text-center text-xs font-bold text-gray-500 uppercase tracking-widest">
//                       Shift Completed
//                     </div>
//                   )}
//                 </div>
//               </GlassCard>
//             );
//           })
//         )}
//       </div>

//       {showManualModal && (
//         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
//           <div
//             className="absolute inset-0 bg-black/80 backdrop-blur-sm"
//             onClick={() => setShowManualModal(false)}
//           />
//           <GlassCard className="relative w-full max-w-md p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto">
//             <div className="flex justify-between items-center mb-6">
//               <h2 className="text-xl font-black text-white">Manual Attendance Entry</h2>
//               <button
//                 onClick={() => setShowManualModal(false)}
//                 className="p-2 text-gray-500 hover:text-white transition-colors"
//               >
//                 <AlertCircle className="w-5 h-5" />
//               </button>
//             </div>

//             <form onSubmit={handleManualSubmit} className="space-y-4">
//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
//                   Staff Member
//                 </label>
//                 <select
//                   name="staffId"
//                   required
//                   value={manualStaffId}
//                   onChange={(e) => setManualStaffId(e.target.value)}
//                   className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
//                 >
//                   <option value="">Choose staff...</option>
//                   {staffMembers.map((s) => (
//                     <option key={s._id} value={s._id}>
//                       {s.name || (typeof s.userId === 'object' ? s.userId.name : 'Unknown')} (
//                       {s.role || (typeof s.userId === 'object' ? s.userId.role : 'other')})
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Date</label>
//                 <input
//                   name="date"
//                   type="date"
//                   required
//                   defaultValue={selectedDate}
//                   className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                 />
//               </div>

//               <div className="grid grid-cols-2 gap-4">
//                 <div className="space-y-1">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
//                     Clock In Time
//                   </label>
//                   <input
//                     name="checkIn"
//                     type="time"
//                     required
//                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                   />
//                 </div>
//                 <div className="space-y-1">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
//                     Clock Out Time
//                   </label>
//                   <input
//                     name="checkOut"
//                     type="time"
//                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                   />
//                 </div>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Status</label>
//                 <select
//                   name="status"
//                   defaultValue="present"
//                   required
//                   className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
//                 >
//                   <option value="present">Present</option>
//                   <option value="absent">Absent</option>
//                   <option value="late">Late</option>
//                   <option value="half_day">Half Day</option>
//                   <option value="on_leave">On Leave</option>
//                   <option value="holiday">Holiday</option>
//                   <option value="sick">Sick</option>
//                 </select>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Notes</label>
//                 <textarea
//                   name="notes"
//                   className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white h-20 resize-none"
//                 />
//               </div>

//               <button
//                 type="submit"
//                 disabled={manualAttendanceMutation.isPending}
//                 className="w-full py-3.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-bold text-sm shadow-xl flex items-center justify-center gap-2"
//               >
//                 {manualAttendanceMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
//                 RECORD LOG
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
//   UserCheck,
//   Plus,
//   AlertCircle,
//   Calendar,
//   Search,
//   Loader2,
//   Clock,
//   ChevronLeft,
//   ChevronRight,
//   MapPin,
//   Timer,
//   RefreshCw,
//   TrendingUp,
//   TimerReset,
// } from 'lucide-react';
// import { GlassCard } from '../components/ui/Cards';
// import { useBranch } from '../context/BranchContext';
// import {
//   useAttendanceList,
//   useCheckIn,
//   useCheckOut,
//   useManualAttendance,
// } from '../hooks/attendance';
// import { useStaffList } from '../hooks/staff';
// import toast from 'react-hot-toast';
// import { StaffMember } from '../services/staffService';
// import { formatMinutes, formatShiftTime, getShiftDisplayName } from '../utils/timeFormatter';

// function getPkDateString(date = new Date()) {
//   return new Intl.DateTimeFormat('en-CA', {
//     timeZone: 'Asia/Karachi',
//   }).format(date);
// }

// function formatPkDateTime(value?: string) {
//   if (!value) return '—';
//   const d = new Date(value);
//   if (Number.isNaN(d.getTime())) return '—';

//   return new Intl.DateTimeFormat('en-PK', {
//     timeZone: 'Asia/Karachi',
//     dateStyle: 'medium',
//     timeStyle: 'short',
//   }).format(d);
// }

// function addDaysToDateString(dateStr: string, days: number) {
//   const [year, month, day] = dateStr.split('-').map(Number);
//   const d = new Date(Date.UTC(year, month - 1, day));
//   d.setUTCDate(d.getUTCDate() + days);
//   return d.toISOString().slice(0, 10);
// }

// function toUtcMidnightIso(dateStr: string) {
//   return new Date(`${dateStr}T00:00:00.000Z`).toISOString();
// }

// function toPkTimeIso(dateStr: string, timeStr: string) {
//   return new Date(`${dateStr}T${timeStr}:00+05:00`).toISOString();
// }

// function resolveUserId(staff: StaffMember): string {
//   if (staff?.userId && typeof staff.userId === 'object') {
//     return staff.userId._id;
//   }
//   if (typeof staff?.userId === 'string') {
//     return staff.userId;
//   }
//   return '';
// }

// function resolveShiftInfo(staff: any, record: any) {
//   const attendanceShift =
//     record?.shiftSnapshot && typeof record.shiftSnapshot === 'object'
//       ? record.shiftSnapshot
//       : record?.shiftId && typeof record.shiftId === 'object'
//         ? record.shiftId
//         : null;

//   const staffShift =
//     staff?.currentShift?.shift && typeof staff.currentShift.shift === 'object'
//       ? staff.currentShift.shift
//       : null;

//   return attendanceShift || staffShift || null;
// }

// function resolveBranchLabel(branchId: any, selectedBranchName: string) {
//   if (!branchId) return selectedBranchName || 'Selected branch';
//   if (typeof branchId === 'string') return selectedBranchName || branchId;
//   return branchId?.name || branchId?._id || selectedBranchName || 'Selected branch';
// }

// const InfoRow = ({ label, value }: { label: string; value: string }) => (
//   <div className="flex justify-between text-xs font-medium gap-3">
//     <span className="text-gray-500 whitespace-nowrap">{label}</span>
//     <span className="text-gray-300 text-right break-words">{value}</span>
//   </div>
// );

// export const AttendanceView = () => {
//   const branchCtx = useBranch() as any;
//   const selectedBranchId = branchCtx.selectedBranchId as string | undefined;
//   const selectedBranchName = branchCtx.selectedBranchName as string | undefined;

//   const [selectedDate, setSelectedDate] = useState(() => getPkDateString());
//   const [searchTerm, setSearchTerm] = useState('');
//   const [showManualModal, setShowManualModal] = useState(false);
//   const [manualStaffId, setManualStaffId] = useState('');

//   const branchLocked = !!selectedBranchId && selectedBranchId !== 'all';

//   const { data: attendanceData, isLoading, refetch, isFetching } = useAttendanceList({
//     date: selectedDate,
//   });

//   const { data: staffData, isLoading: staffLoading } = useStaffList(
//     { limit: 100 },
//     branchLocked ? selectedBranchId : undefined,
//   );

//   const staffMembers = staffData?.staff || [];
//   const attendanceRecords = attendanceData?.attendance || [];

//   const checkInMutation = useCheckIn();
//   const checkOutMutation = useCheckOut();
//   const manualAttendanceMutation = useManualAttendance();

//   const recordByStaffId = useMemo(() => {
//     const map = new Map<string, any>();

//     for (const record of attendanceRecords) {
//       const staffObj =
//         record?.staffProfileId && typeof record.staffProfileId === 'object'
//           ? record.staffProfileId
//           : null;

//       const id =
//         staffObj?._id ||
//         (typeof record?.staffProfileId === 'string' ? record.staffProfileId : '');

//       if (id) map.set(id, record);
//     }

//     return map;
//   }, [attendanceRecords]);

//   const totals = useMemo(() => {
//     return attendanceRecords.reduce(
//       (acc, record) => {
//         acc.late += Number(record?.lateMinutes || 0);
//         acc.overtime += Number(record?.overtimeMinutes || 0);
//         acc.working += Number(record?.workingHours || 0);
//         return acc;
//       },
//       { late: 0, overtime: 0, working: 0 },
//     );
//   }, [attendanceRecords]);

//   const gridData = useMemo(() => {
//     const query = searchTerm.toLowerCase();

//     return staffMembers
//       .map((staff) => {
//         const record = recordByStaffId.get(staff._id) || null;
//         const shift = resolveShiftInfo(staff, record);

//         return { staff, record, shift };
//       })
//       .filter(({ staff }) => {
//         const userObj =
//           staff?.userId && typeof staff.userId === 'object' ? staff.userId : undefined;

//         const name = (staff?.name || userObj?.name || '').toLowerCase();
//         const role = (staff?.role || userObj?.role || 'other').toLowerCase();

//         return name.includes(query) || role.includes(query);
//       });
//   }, [recordByStaffId, searchTerm, staffMembers]);

//   const handleCheckIn = async (staff: StaffMember, shift: any) => {
//     try {
//       if (!shift?.startTime || !shift?.endTime) {
//         toast.error('No shift assigned for this staff member');
//         return;
//       }

//       const userId = resolveUserId(staff);
//       if (!userId) {
//         toast.error('Missing user link for this staff member');
//         return;
//       }

//       await checkInMutation.mutateAsync({
//         staffProfileId: staff._id,
//         userId,
//         date: toUtcMidnightIso(selectedDate),
//         checkIn: new Date().toISOString(),
//         status: 'present',
//       });
//     } catch {
//       // toast handled in hook
//     }
//   };

//   const handleCheckOut = async (recordId: string) => {
//     try {
//       await checkOutMutation.mutateAsync({
//         id: recordId,
//         input: {
//           checkOutTime: new Date().toISOString(),
//         },
//       });
//     } catch {
//       // toast handled in hook
//     }
//   };

//   const handleManualSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     const fd = new FormData(e.currentTarget);

//     const staffId = String(fd.get('staffId') || '');
//     const date = String(fd.get('date') || '');
//     const checkInTime = String(fd.get('checkIn') || '');
//     const checkOutTime = String(fd.get('checkOut') || '');
//     const status = String(fd.get('status') || 'present') as any;
//     const notes = String(fd.get('notes') || '').trim() || undefined;

//     const selectedStaff = staffMembers.find((s) => s._id === staffId);
//     const userId = selectedStaff ? resolveUserId(selectedStaff) : '';

//     if (!staffId || !userId || !date || !checkInTime) {
//       toast.error('Please fill all required fields');
//       return;
//     }

//     try {
//       await manualAttendanceMutation.mutateAsync({
//         staffProfileId: staffId,
//         userId,
//         date: toUtcMidnightIso(date),
//         checkIn: toPkTimeIso(date, checkInTime),
//         checkOut: checkOutTime ? toPkTimeIso(date, checkOutTime) : undefined,
//         status,
//         notes,
//       });

//       setShowManualModal(false);
//       setManualStaffId('');
//       e.currentTarget.reset();
//     } catch {
//       // toast handled in hook
//     }
//   };

//   const todayLabel = new Intl.DateTimeFormat('en-PK', {
//     timeZone: 'Asia/Karachi',
//     weekday: 'long',
//     month: 'short',
//     day: 'numeric',
//     year: 'numeric',
//   }).format(new Date(`${selectedDate}T00:00:00.000Z`));

//   return (
//     <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//         <div>
//           <h1 className="text-3xl font-black text-white tracking-tight">Attendance Center</h1>
//           <p className="text-gray-400 font-medium mt-1">
//             Branch-safe attendance tracking with shift timing, late minutes, and overtime.
//           </p>
//         </div>

//         <div className="flex gap-3">
//           <button
//             onClick={() => refetch()}
//             className="flex items-center px-5 py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-2xl transition-all font-bold text-sm"
//           >
//             <RefreshCw className={`w-5 h-5 mr-2 ${isFetching ? 'animate-spin' : ''}`} />
//             Refresh
//           </button>

//           <button
//             onClick={() => setShowManualModal(true)}
//             disabled={!branchLocked}
//             className="flex items-center px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl shadow-xl shadow-indigo-500/20 transition-all font-black text-sm uppercase tracking-widest"
//           >
//             <Plus className="w-5 h-5 mr-2" /> Manual Entry
//           </button>
//         </div>
//       </div>

//       {!branchLocked && (
//         <GlassCard className="p-4 border border-amber-400/20 bg-amber-400/10 text-amber-200">
//           Select one branch first. Attendance is branch-wise and cannot be mixed across branches.
//         </GlassCard>
//       )}

//       <GlassCard className="p-4 flex flex-col md:flex-row gap-4 items-center">
//         <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl">
//           <Calendar className="w-4 h-4 text-indigo-400" />
//           <input
//             type="date"
//             value={selectedDate}
//             onChange={(e) => setSelectedDate(e.target.value)}
//             className="bg-transparent text-white text-sm outline-none"
//           />
//         </div>

//         <div className="flex items-center gap-2">
//           <button
//             type="button"
//             onClick={() => setSelectedDate((prev) => addDaysToDateString(prev, -1))}
//             className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white"
//           >
//             <ChevronLeft className="w-5 h-5" />
//           </button>
//           <button
//             type="button"
//             onClick={() => setSelectedDate(getPkDateString())}
//             className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white text-xs font-bold uppercase tracking-wider"
//           >
//             Today
//           </button>
//           <button
//             type="button"
//             onClick={() => setSelectedDate((prev) => addDaysToDateString(prev, 1))}
//             className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white"
//           >
//             <ChevronRight className="w-5 h-5" />
//           </button>
//         </div>

//         <div className="flex-1 relative w-full">
//           <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
//           <input
//             type="text"
//             placeholder="Search staff by name or role..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500/50 transition-all"
//           />
//         </div>
//       </GlassCard>

//       <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Branch</p>
//               <p className="text-lg font-black text-white mt-1">
//                 {selectedBranchName || 'Selected branch'}
//               </p>
//             </div>
//             <div className="p-3 rounded-xl bg-indigo-500/10">
//               <MapPin className="w-6 h-6 text-indigo-400" />
//             </div>
//           </div>
//         </GlassCard>

//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Date</p>
//               <p className="text-lg font-black text-white mt-1">{todayLabel}</p>
//             </div>
//             <div className="p-3 rounded-xl bg-purple-500/10">
//               <Calendar className="w-6 h-6 text-purple-400" />
//             </div>
//           </div>
//         </GlassCard>

//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Late / OT</p>
//               <p className="text-lg font-black text-white mt-1">
//                 {formatMinutes(totals.late)} / {formatMinutes(totals.overtime)}
//               </p>
//             </div>
//             <div className="p-3 rounded-xl bg-amber-500/10">
//               <TimerReset className="w-6 h-6 text-amber-400" />
//             </div>
//           </div>
//         </GlassCard>

//         <GlassCard className="p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Working</p>
//               <p className="text-lg font-black text-white mt-1">{totals.working.toFixed(2)}h</p>
//             </div>
//             <div className="p-3 rounded-xl bg-emerald-500/10">
//               <TrendingUp className="w-6 h-6 text-emerald-400" />
//             </div>
//           </div>
//         </GlassCard>
//       </div>

//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//         {isLoading || staffLoading ? (
//           [...Array(6)].map((_, i) => (
//             <div key={i} className="h-56 rounded-3xl bg-white/5 animate-pulse" />
//           ))
//         ) : gridData.length === 0 ? (
//           <div className="col-span-full py-16 text-center rounded-3xl border border-white/10 bg-white/5">
//             <UserCheck className="w-12 h-12 text-gray-600 mx-auto mb-4" />
//             <p className="text-gray-400 font-semibold">No staff records found</p>
//             <p className="text-gray-600 text-sm mt-1">
//               {branchLocked
//                 ? 'No staff in this branch or no attendance for selected date.'
//                 : 'Select a branch first.'}
//             </p>
//           </div>
//         ) : (
//           gridData.map(({ staff, record, shift }) => {
//             const userObj =
//               staff?.userId && typeof staff.userId === 'object' ? staff.userId : undefined;

//             const displayName = staff?.name || userObj?.name || 'Unknown';
//             const role = staff?.role || userObj?.role || 'other';

//             const hasShift = !!shift?.startTime && !!shift?.endTime;
//             const hasCheckIn = !!record?.checkIn;
//             const hasCheckOut = !!record?.checkOut;
//             const branchLabel = resolveBranchLabel(
//               record?.branchId || staff?.branchId,
//               selectedBranchName || '',
//             );

//             return (
//               <GlassCard key={staff._id} className="p-6 relative flex flex-col justify-between">
//                 <div>
//                   <div className="flex justify-between items-start mb-3 gap-4">
//                     <div>
//                       <h3 className="font-bold text-white text-lg">{displayName}</h3>
//                       <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">
//                         {role}
//                       </p>
//                     </div>

//                     {record ? (
//                       <span
//                         className={`px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider ${
//                           record.status === 'present'
//                             ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
//                             : record.status === 'late'
//                               ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
//                               : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
//                         }`}
//                       >
//                         {record.status}
//                       </span>
//                     ) : (
//                       <span className="px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider bg-white/5 text-gray-500 border border-white/5">
//                         No Log
//                       </span>
//                     )}
//                   </div>

//                   <div className="space-y-2 my-4">
//                     <InfoRow label="Shift" value={getShiftDisplayName(shift)} />
//                     <InfoRow
//                       label="Shift Time"
//                       value={hasShift ? formatShiftTime(shift) : '—'}
//                     />
//                     <InfoRow
//                       label="Check In"
//                       value={record?.checkIn ? formatPkDateTime(record.checkIn) : '—'}
//                     />
//                     <InfoRow
//                       label="Check Out"
//                       value={record?.checkOut ? formatPkDateTime(record.checkOut) : '—'}
//                     />
//                     <InfoRow label="Late" value={formatMinutes(record?.lateMinutes ?? 0)} />
//                     <InfoRow
//                       label="Overtime"
//                       value={formatMinutes(record?.overtimeMinutes ?? 0)}
//                     />
//                     <InfoRow
//                       label="Gross Working"
//                       value={formatMinutes(record?.grossWorkingMinutes ?? 0)}
//                     />
//                     <InfoRow
//                       label="Net Working"
//                       value={formatMinutes(record?.netWorkingMinutes ?? 0)}
//                     />
//                     <InfoRow
//                       label="Working Hours"
//                       value={`${Number(record?.workingHours ?? 0).toFixed(2)}h`}
//                     />
//                     <InfoRow label="Branch" value={branchLabel} />
//                   </div>

//                   {hasShift && (
//                     <div className="mt-4 p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20">
//                       <div className="flex items-center gap-2 text-indigo-300 text-xs font-black uppercase tracking-widest mb-1">
//                         <Timer className="w-4 h-4" />
//                         Shift Snapshot
//                       </div>
//                       <p className="text-sm text-gray-300">
//                         Break: {shift.breakMinutes ?? 0} min • Grace: {shift.lateGraceMinutes ?? 0}{' '}
//                         min • OT starts after {shift.overtimeAllowedAfterMinutes ?? 0} min
//                       </p>
//                     </div>
//                   )}

//                   {!hasShift && (
//                     <div className="mt-4 p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20">
//                       <p className="text-sm text-rose-300 font-semibold">
//                         No shift assigned. Check-in is blocked.
//                       </p>
//                     </div>
//                   )}

//                   {record?.notes && (
//                     <div className="mt-4 p-3 rounded-2xl bg-white/5 border border-white/10">
//                       <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Notes</p>
//                       <p className="text-sm text-gray-300">{record.notes}</p>
//                     </div>
//                   )}
//                 </div>

//                 <div className="mt-4 pt-4 border-t border-white/5">
//                   {!hasShift ? (
//                     <div className="w-full py-2.5 bg-white/5 border border-white/5 rounded-xl text-center text-xs font-bold text-gray-500 uppercase tracking-widest">
//                       Shift Required
//                     </div>
//                   ) : !hasCheckIn ? (
//                     <button
//                       onClick={() => handleCheckIn(staff, shift)}
//                       disabled={checkInMutation.isPending || !branchLocked}
//                       className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
//                     >
//                       {checkInMutation.isPending ? (
//                         <Loader2 className="w-4 h-4 animate-spin" />
//                       ) : (
//                         <Clock className="w-4 h-4" />
//                       )}
//                       Clock In Present
//                     </button>
//                   ) : !hasCheckOut ? (
//                     <button
//                       onClick={() => handleCheckOut(record._id)}
//                       disabled={checkOutMutation.isPending}
//                       className="w-full py-2.5 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500 hover:text-white text-rose-400 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2"
//                     >
//                       {checkOutMutation.isPending ? (
//                         <Loader2 className="w-4 h-4 animate-spin" />
//                       ) : (
//                         <Clock className="w-4 h-4" />
//                       )}
//                       Clock Out
//                     </button>
//                   ) : (
//                     <div className="w-full py-2.5 bg-white/5 border border-white/5 rounded-xl text-center text-xs font-bold text-gray-500 uppercase tracking-widest">
//                       Shift Completed
//                     </div>
//                   )}
//                 </div>
//               </GlassCard>
//             );
//           })
//         )}
//       </div>

//       {showManualModal && (
//         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
//           <div
//             className="absolute inset-0 bg-black/80 backdrop-blur-sm"
//             onClick={() => setShowManualModal(false)}
//           />
//           <GlassCard className="relative w-full max-w-md p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto">
//             <div className="flex justify-between items-center mb-6">
//               <h2 className="text-xl font-black text-white">Manual Attendance Entry</h2>
//               <button
//                 onClick={() => setShowManualModal(false)}
//                 className="p-2 text-gray-500 hover:text-white transition-colors"
//               >
//                 <AlertCircle className="w-5 h-5" />
//               </button>
//             </div>

//             <form onSubmit={handleManualSubmit} className="space-y-4">
//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
//                   Staff Member
//                 </label>
//                 <select
//                   name="staffId"
//                   required
//                   value={manualStaffId}
//                   onChange={(e) => setManualStaffId(e.target.value)}
//                   className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
//                 >
//                   <option value="">Choose staff...</option>
//                   {staffMembers.map((s) => (
//                     <option key={s._id} value={s._id}>
//                       {s.name || (typeof s.userId === 'object' ? s.userId.name : 'Unknown')} (
//                       {s.role || (typeof s.userId === 'object' ? s.userId.role : 'other')})
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Date</label>
//                 <input
//                   name="date"
//                   type="date"
//                   required
//                   defaultValue={selectedDate}
//                   className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                 />
//               </div>

//               <div className="grid grid-cols-2 gap-4">
//                 <div className="space-y-1">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
//                     Clock In Time
//                   </label>
//                   <input
//                     name="checkIn"
//                     type="time"
//                     required
//                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                   />
//                 </div>
//                 <div className="space-y-1">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
//                     Clock Out Time
//                   </label>
//                   <input
//                     name="checkOut"
//                     type="time"
//                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
//                   />
//                 </div>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Status</label>
//                 <select
//                   name="status"
//                   defaultValue="present"
//                   required
//                   className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
//                 >
//                   <option value="present">Present</option>
//                   <option value="absent">Absent</option>
//                   <option value="late">Late</option>
//                   <option value="half_day">Half Day</option>
//                   <option value="on_leave">On Leave</option>
//                   <option value="holiday">Holiday</option>
//                   <option value="sick">Sick</option>
//                 </select>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Notes</label>
//                 <textarea
//                   name="notes"
//                   className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white h-20 resize-none"
//                 />
//               </div>

//               <button
//                 type="submit"
//                 disabled={manualAttendanceMutation.isPending}
//                 className="w-full py-3.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-bold text-sm shadow-xl flex items-center justify-center gap-2"
//               >
//                 {manualAttendanceMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
//                 RECORD LOG
//               </button>
//             </form>
//           </GlassCard>
//         </div>
//       )}
//     </div>
//   );
// };


import React, { useMemo, useState } from 'react';
import {
  UserCheck,
  Plus,
  AlertCircle,
  Calendar,
  Search,
  Loader2,
  Clock,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Timer,
  RefreshCw,
  TrendingUp,
  TimerReset,
} from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import { useBranch } from '../context/BranchContext';
import {
  useAttendanceList,
  useCheckIn,
  useCheckOut,
  useManualAttendance,
} from '../hooks/attendance';
import { useStaffList } from '../hooks/staff';
import toast from 'react-hot-toast';
import { StaffMember } from '../services/staffService';
import { formatMinutes, formatShiftTime, getShiftDisplayName } from '../utils/timeFormatter';

function getPkDateString(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Karachi',
  }).format(date);
}

function formatPkDateTime(value?: string) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';

  return new Intl.DateTimeFormat('en-PK', {
    timeZone: 'Asia/Karachi',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d);
}

function addDaysToDateString(dateStr: string, days: number) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(Date.UTC(year, month - 1, day));
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function toUtcMidnightIso(dateStr: string) {
  return new Date(`${dateStr}T00:00:00.000Z`).toISOString();
}

function toPkTimeIso(dateStr: string, timeStr: string) {
  return new Date(`${dateStr}T${timeStr}:00+05:00`).toISOString();
}

function resolveUserId(staff: StaffMember): string {
  if (staff?.userId && typeof staff.userId === 'object') {
    return staff.userId._id;
  }
  if (typeof staff?.userId === 'string') {
    return staff.userId;
  }
  return '';
}

function resolveShiftInfo(staff: any, record: any) {
  const attendanceShift =
    record?.shiftSnapshot && typeof record.shiftSnapshot === 'object'
      ? record.shiftSnapshot
      : record?.shiftId && typeof record.shiftId === 'object'
        ? record.shiftId
        : null;

  const staffShift =
    staff?.currentShift?.shift && typeof staff.currentShift.shift === 'object'
      ? staff.currentShift.shift
      : null;

  return attendanceShift || staffShift || null;
}

function resolveBranchLabel(branchId: any, selectedBranchName: string) {
  if (!branchId) return selectedBranchName || 'Selected branch';
  if (typeof branchId === 'string') return selectedBranchName || branchId;
  return branchId?.name || branchId?._id || selectedBranchName || 'Selected branch';
}

const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between text-xs font-medium gap-3">
    <span className="text-gray-500 whitespace-nowrap">{label}</span>
    <span className="text-gray-300 text-right break-words">{value}</span>
  </div>
);

export const AttendanceView = () => {
  const branchCtx = useBranch() as any;
  const selectedBranchId = branchCtx.selectedBranchId as string | undefined;
  const selectedBranchName = branchCtx.selectedBranchName as string | undefined;

  const [selectedDate, setSelectedDate] = useState(() => getPkDateString());
  const [searchTerm, setSearchTerm] = useState('');
  const [showManualModal, setShowManualModal] = useState(false);
  const [manualStaffId, setManualStaffId] = useState('');

  const branchLocked = !!selectedBranchId && selectedBranchId !== 'all';

  const { data: attendanceData, isLoading, refetch, isFetching } = useAttendanceList({
    date: selectedDate,
  });

  const { data: staffData, isLoading: staffLoading } = useStaffList(
    { limit: 100 },
    branchLocked ? selectedBranchId : undefined,
  );

  const staffMembers = staffData?.staff || [];
  const attendanceRecords = attendanceData?.attendance || [];

  const checkInMutation = useCheckIn();
  const checkOutMutation = useCheckOut();
  const manualAttendanceMutation = useManualAttendance();

  const recordByStaffId = useMemo(() => {
    const map = new Map<string, any>();

    for (const record of attendanceRecords) {
      const staffObj =
        record?.staffProfileId && typeof record.staffProfileId === 'object'
          ? record.staffProfileId
          : null;

      const id =
        staffObj?._id ||
        (typeof record?.staffProfileId === 'string' ? record.staffProfileId : '');

      if (id) map.set(id, record);
    }

    return map;
  }, [attendanceRecords]);

  const totals = useMemo(() => {
    return attendanceRecords.reduce(
      (acc, record) => {
        acc.late += Number(record?.lateMinutes || 0);
        acc.overtime += Number(record?.overtimeMinutes || 0);
        acc.working += Number(record?.workingHours || 0);
        return acc;
      },
      { late: 0, overtime: 0, working: 0 },
    );
  }, [attendanceRecords]);

  const gridData = useMemo(() => {
    const query = searchTerm.toLowerCase();

    return staffMembers
      .map((staff) => {
        const record = recordByStaffId.get(staff._id) || null;
        const shift = resolveShiftInfo(staff, record);

        return { staff, record, shift };
      })
      .filter(({ staff }) => {
        const userObj =
          staff?.userId && typeof staff.userId === 'object' ? staff.userId : undefined;

        const name = (staff?.name || userObj?.name || '').toLowerCase();
        const role = (staff?.role || userObj?.role || 'other').toLowerCase();

        return name.includes(query) || role.includes(query);
      });
  }, [recordByStaffId, searchTerm, staffMembers]);

  const handleCheckIn = async (staff: StaffMember, shift: any) => {
    try {
      if (!shift?.startTime || !shift?.endTime) {
        toast.error('No shift assigned for this staff member');
        return;
      }

      const userId = resolveUserId(staff);
      if (!userId) {
        toast.error('Missing user link for this staff member');
        return;
      }

      await checkInMutation.mutateAsync({
        staffProfileId: staff._id,
        userId,
        date: toUtcMidnightIso(selectedDate),
        checkIn: new Date().toISOString(),
        status: 'present',
      });
    } catch {
      // toast handled in hook
    }
  };

  const handleCheckOut = async (recordId: string) => {
    try {
      await checkOutMutation.mutateAsync({
        id: recordId,
        input: {
          checkOutTime: new Date().toISOString(),
        },
      });
    } catch {
      // toast handled in hook
    }
  };

  const handleManualSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);

    const staffId = String(fd.get('staffId') || '');
    const date = String(fd.get('date') || '');
    const checkInTime = String(fd.get('checkIn') || '');
    const checkOutTime = String(fd.get('checkOut') || '');
    const status = String(fd.get('status') || 'present') as any;
    const notes = String(fd.get('notes') || '').trim() || undefined;

    const selectedStaff = staffMembers.find((s) => s._id === staffId);
    const userId = selectedStaff ? resolveUserId(selectedStaff) : '';

    if (!staffId || !userId || !date || !checkInTime) {
      toast.error('Please fill all required fields');
      return;
    }

    try {
      await manualAttendanceMutation.mutateAsync({
        staffProfileId: staffId,
        userId,
        date: toUtcMidnightIso(date),
        checkIn: toPkTimeIso(date, checkInTime),
        checkOut: checkOutTime ? toPkTimeIso(date, checkOutTime) : undefined,
        status,
        notes,
      });

      setShowManualModal(false);
      setManualStaffId('');
      e.currentTarget.reset();
    } catch {
      // toast handled in hook
    }
  };

  const todayLabel = new Intl.DateTimeFormat('en-PK', {
    timeZone: 'Asia/Karachi',
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${selectedDate}T00:00:00.000Z`));

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Attendance Center</h1>
          <p className="text-gray-400 font-medium mt-1">
            Branch-safe attendance tracking with shift timing, late minutes, and overtime.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => refetch()}
            className="flex items-center px-5 py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-2xl transition-all font-bold text-sm"
          >
            <RefreshCw className={`w-5 h-5 mr-2 ${isFetching ? 'animate-spin' : ''}`} />
            Refresh
          </button>

          <button
            onClick={() => setShowManualModal(true)}
            disabled={!branchLocked}
            className="flex items-center px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl shadow-xl shadow-indigo-500/20 transition-all font-black text-sm uppercase tracking-widest"
          >
            <Plus className="w-5 h-5 mr-2" /> Manual Entry
          </button>
        </div>
      </div>

      {!branchLocked && (
        <GlassCard className="p-4 border border-amber-400/20 bg-amber-400/10 text-amber-200">
          Select one branch first. Attendance is branch-wise and cannot be mixed across branches.
        </GlassCard>
      )}

      <GlassCard className="p-4 flex flex-col md:flex-row gap-4 items-center">
        <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl">
          <Calendar className="w-4 h-4 text-indigo-400" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-transparent text-white text-sm outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedDate((prev) => addDaysToDateString(prev, -1))}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setSelectedDate(getPkDateString())}
            className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white text-xs font-bold uppercase tracking-wider"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => setSelectedDate((prev) => addDaysToDateString(prev, 1))}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input
            type="text"
            placeholder="Search staff by name or role..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500/50 transition-all"
          />
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <GlassCard className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Branch</p>
              <p className="text-lg font-black text-white mt-1">
                {selectedBranchName || 'Selected branch'}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-indigo-500/10">
              <MapPin className="w-6 h-6 text-indigo-400" />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Date</p>
              <p className="text-lg font-black text-white mt-1">{todayLabel}</p>
            </div>
            <div className="p-3 rounded-xl bg-purple-500/10">
              <Calendar className="w-6 h-6 text-purple-400" />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Late / OT</p>
              <p className="text-lg font-black text-white mt-1">
                {formatMinutes(totals.late)} / {formatMinutes(totals.overtime)}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-amber-500/10">
              <TimerReset className="w-6 h-6 text-amber-400" />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Working</p>
              <p className="text-lg font-black text-white mt-1">{totals.working.toFixed(2)}h</p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-500/10">
              <TrendingUp className="w-6 h-6 text-emerald-400" />
            </div>
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading || staffLoading ? (
          [...Array(6)].map((_, i) => (
            <div key={i} className="h-56 rounded-3xl bg-white/5 animate-pulse" />
          ))
        ) : gridData.length === 0 ? (
          <div className="col-span-full py-16 text-center rounded-3xl border border-white/10 bg-white/5">
            <UserCheck className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 font-semibold">No staff records found</p>
            <p className="text-gray-600 text-sm mt-1">
              {branchLocked
                ? 'No staff in this branch or no attendance for selected date.'
                : 'Select a branch first.'}
            </p>
          </div>
        ) : (
          gridData.map(({ staff, record, shift }) => {
            const userObj =
              staff?.userId && typeof staff.userId === 'object' ? staff.userId : undefined;

            const displayName = staff?.name || userObj?.name || 'Unknown';
            const role = staff?.role || userObj?.role || 'other';

            const hasShift = !!shift?.startTime && !!shift?.endTime;
            const hasCheckIn = !!record?.checkIn;
            const hasCheckOut = !!record?.checkOut;
            const branchLabel = resolveBranchLabel(
              record?.branchId || staff?.branchId,
              selectedBranchName || '',
            );

            return (
              <GlassCard key={staff._id} className="p-6 relative flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-3 gap-4">
                    <div>
                      <h3 className="font-bold text-white text-lg">{displayName}</h3>
                      <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">
                        {role}
                      </p>
                    </div>

                    {record ? (
                      <span
                        className={`px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider ${
                          record.status === 'present'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : record.status === 'late'
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        {record.status}
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider bg-white/5 text-gray-500 border border-white/5">
                        No Log
                      </span>
                    )}
                  </div>

                  <div className="space-y-2 my-4">
                    <InfoRow label="Shift" value={getShiftDisplayName(shift)} />
                    <InfoRow
                      label="Shift Time"
                      value={hasShift ? formatShiftTime(shift) : '—'}
                    />
                    <InfoRow
                      label="Check In"
                      value={record?.checkIn ? formatPkDateTime(record.checkIn) : '—'}
                    />
                    <InfoRow
                      label="Check Out"
                      value={record?.checkOut ? formatPkDateTime(record.checkOut) : '—'}
                    />
                    <InfoRow label="Late" value={formatMinutes(record?.lateMinutes ?? 0)} />
                    <InfoRow
                      label="Overtime"
                      value={formatMinutes(record?.overtimeMinutes ?? 0)}
                    />
                    <InfoRow
                      label="Gross Working"
                      value={formatMinutes(record?.grossWorkingMinutes ?? 0)}
                    />
                    <InfoRow
                      label="Net Working"
                      value={formatMinutes(record?.netWorkingMinutes ?? 0)}
                    />
                    <InfoRow
                      label="Working Hours"
                      value={`${Number(record?.workingHours ?? 0).toFixed(2)}h`}
                    />
                    <InfoRow label="Branch" value={branchLabel} />
                  </div>

                  {hasShift && (
                    <div className="mt-4 p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20">
                      <div className="flex items-center gap-2 text-indigo-300 text-xs font-black uppercase tracking-widest mb-1">
                        <Timer className="w-4 h-4" />
                        Shift Snapshot
                      </div>
                      <p className="text-sm text-gray-300">
                        Break: {shift.breakMinutes ?? 0} min • Grace: {shift.lateGraceMinutes ?? 0}{' '}
                        min • OT starts after {shift.overtimeAllowedAfterMinutes ?? 0} min
                      </p>
                    </div>
                  )}

                  {!hasShift && (
                    <div className="mt-4 p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20">
                      <p className="text-sm text-rose-300 font-semibold">
                        No shift assigned. Check-in is blocked.
                      </p>
                    </div>
                  )}

                  {record?.notes && (
                    <div className="mt-4 p-3 rounded-2xl bg-white/5 border border-white/10">
                      <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Notes</p>
                      <p className="text-sm text-gray-300">{record.notes}</p>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-white/5">
                  {!hasShift ? (
                    <div className="w-full py-2.5 bg-white/5 border border-white/5 rounded-xl text-center text-xs font-bold text-gray-500 uppercase tracking-widest">
                      Shift Required
                    </div>
                  ) : !hasCheckIn ? (
                    <button
                      onClick={() => handleCheckIn(staff, shift)}
                      disabled={checkInMutation.isPending || !branchLocked}
                      className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
                    >
                      {checkInMutation.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Clock className="w-4 h-4" />
                      )}
                      Clock In Present
                    </button>
                  ) : !hasCheckOut ? (
                    <button
                      onClick={() => handleCheckOut(record._id)}
                      disabled={checkOutMutation.isPending}
                      className="w-full py-2.5 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500 hover:text-white text-rose-400 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2"
                    >
                      {checkOutMutation.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Clock className="w-4 h-4" />
                      )}
                      Clock Out
                    </button>
                  ) : (
                    <div className="w-full py-2.5 bg-white/5 border border-white/5 rounded-xl text-center text-xs font-bold text-gray-500 uppercase tracking-widest">
                      Shift Completed
                    </div>
                  )}
                </div>
              </GlassCard>
            );
          })
        )}
      </div>

      {showManualModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setShowManualModal(false)}
          />
          <GlassCard className="relative w-full max-w-md p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-black text-white">Manual Attendance Entry</h2>
              <button
                onClick={() => setShowManualModal(false)}
                className="p-2 text-gray-500 hover:text-white transition-colors"
              >
                <AlertCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                  Staff Member
                </label>
                <select
                  name="staffId"
                  required
                  value={manualStaffId}
                  onChange={(e) => setManualStaffId(e.target.value)}
                  className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
                >
                  <option value="">Choose staff...</option>
                  {staffMembers.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name || (typeof s.userId === 'object' ? s.userId.name : 'Unknown')} (
                      {s.role || (typeof s.userId === 'object' ? s.userId.role : 'other')})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Date</label>
                <input
                  name="date"
                  type="date"
                  required
                  defaultValue={selectedDate}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                    Clock In Time
                  </label>
                  <input
                    name="checkIn"
                    type="time"
                    required
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                    Clock Out Time
                  </label>
                  <input
                    name="checkOut"
                    type="time"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Status</label>
                <select
                  name="status"
                  defaultValue="present"
                  required
                  className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
                >
                  <option value="present">Present</option>
                  <option value="absent">Absent</option>
                  <option value="late">Late</option>
                  <option value="half_day">Half Day</option>
                  <option value="on_leave">On Leave</option>
                  <option value="holiday">Holiday</option>
                  <option value="sick">Sick</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Notes</label>
                <textarea
                  name="notes"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white h-20 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={manualAttendanceMutation.isPending}
                className="w-full py-3.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-bold text-sm shadow-xl flex items-center justify-center gap-2"
              >
                {manualAttendanceMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                RECORD LOG
              </button>
            </form>
          </GlassCard>
        </div>
      )}
    </div>
  );
};