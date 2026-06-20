// import React, { useState } from 'react';
// import { 
//   Wallet, Plus, DollarSign, Calendar, RefreshCw, Loader2, ArrowUpRight, ArrowDownRight, ShieldAlert, Sparkles, PlusCircle
// } from 'lucide-react';
// import { GlassCard } from '../components/ui/Cards';
// import { useBranch } from '../context/BranchContext';
// import { 
//   useCreateSalaryProfile, 
//   useRequestAdvance, 
//   useReviewAdvance, 
//   useAddStaffDue, 
//   useGeneratePayroll 
// } from '../hooks/payroll';
// import { useStaffList } from '../hooks/staff';

// export const PayrollView = () => {
//   const { selectedBranchId } = useBranch();
//   const [activeTab, setActiveTab] = useState<'profiles' | 'advances' | 'runs'>('profiles');
//   const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
//   const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

//   // Dialogs
//   const [showProfileModal, setShowProfileModal] = useState(false);
//   const [showAdvanceModal, setShowAdvanceModal] = useState(false);
//   const [showDueModal, setShowDueModal] = useState(false);

//   // Queries
//   const { data: staffData, isLoading: staffLoading } = useStaffList({ limit: 100 });
//   const staffMembers = staffData?.staff || [];

//   // Mutations
//   const createProfileMutation = useCreateSalaryProfile();
//   const requestAdvanceMutation = useRequestAdvance();
//   const addDueMutation = useAddStaffDue();
//   const generatePayrollMutation = useGeneratePayroll();

//   const handleProfileSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     const fd = new FormData(e.currentTarget);
//     const payload = {
//       staffId: fd.get('staffId') as string,
//       baseSalary: Number(fd.get('baseSalary')),
//       allowances: Number(fd.get('allowances')) || 0,
//       deductions: Number(fd.get('deductions')) || 0,
//       bankName: fd.get('bankName') as string || undefined,
//       bankAccount: fd.get('bankAccount') as string || undefined,
//     };

//     try {
//       await createProfileMutation.mutateAsync(payload);
//       setShowProfileModal(false);
//     } catch (e) {
//       // toast in hook
//     }
//   };

//   const handleAdvanceSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     const fd = new FormData(e.currentTarget);
//     const payload = {
//       staffId: fd.get('staffId') as string,
//       amount: Number(fd.get('amount')),
//       reason: fd.get('reason') as string,
//     };

//     try {
//       await requestAdvanceMutation.mutateAsync(payload);
//       setShowAdvanceModal(false);
//     } catch (e) {
//       // toast in hook
//     }
//   };

//   const handleDueSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     const fd = new FormData(e.currentTarget);
//     const payload = {
//       staffId: fd.get('staffId') as string,
//       amount: Number(fd.get('amount')),
//       description: fd.get('description') as string,
//       type: fd.get('type') as any,
//       date: new Date().toISOString().slice(0, 10),
//     };

//     try {
//       await addDueMutation.mutateAsync(payload);
//       setShowDueModal(false);
//     } catch (e) {
//       // toast in hook
//     }
//   };

//   const handleRunPayroll = async () => {
//     if (window.confirm(`Generate payroll for branch for ${selectedMonth}/${selectedYear}?`)) {
//       try {
//         await generatePayrollMutation.mutateAsync({
//           month: selectedMonth,
//           year: selectedYear,
//         });
//       } catch (e) {
//         // toast in hook
//       }
//     }
//   };

//   return (
//     <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//         <div>
//           <h1 className="text-3xl font-black text-white tracking-tight">Payroll Operations</h1>
//           <p className="text-gray-400 font-medium mt-1">
//             Setup base salaries, manage advance payouts, add bonus/dues, and run monthly payroll cycles.
//           </p>
//         </div>
//         <div className="flex gap-2.5">
//           <button
//             onClick={() => setShowDueModal(true)}
//             className="flex items-center px-4 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl transition-all font-bold text-xs uppercase"
//           >
//             <PlusCircle className="w-4 h-4 mr-1.5 text-purple-400" /> Record Due/Bonus
//           </button>
//           <button
//             onClick={() => setShowAdvanceModal(true)}
//             className="flex items-center px-4 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl transition-all font-bold text-xs uppercase"
//           >
//             <ArrowUpRight className="w-4 h-4 mr-1.5 text-amber-400" /> Advance Request
//           </button>
//           <button
//             onClick={() => setShowProfileModal(true)}
//             className="flex items-center px-5 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white rounded-2xl shadow-xl transition-all font-black text-sm uppercase tracking-wider"
//           >
//             <Wallet className="w-4 h-4 mr-2" /> Setup Profile
//           </button>
//         </div>
//       </div>

//       {/* Tabs */}
//       <div className="flex border-b border-white/5 gap-6">
//         {[
//           { id: 'profiles', label: 'Salary Profiles' },
//           { id: 'advances', label: 'Dues & Adjustments' },
//           { id: 'runs', label: 'Payroll Generation' },
//         ].map(tab => (
//           <button
//             key={tab.id}
//             onClick={() => setActiveTab(tab.id as any)}
//             className={`pb-4 text-sm font-black uppercase tracking-wider transition-all relative ${
//               activeTab === tab.id ? 'text-white' : 'text-gray-500 hover:text-gray-300'
//             }`}
//           >
//             {tab.label}
//             {activeTab === tab.id && (
//               <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,1)]" />
//             )}
//           </button>
//         ))}
//       </div>

//       {/* Content views */}
//       {activeTab === 'profiles' && (
//         <GlassCard className="overflow-hidden">
//           <div className="px-6 py-4 border-b border-white/5">
//             <h2 className="text-lg font-bold text-white">Staff Compensation Ledger</h2>
//           </div>
//           <div className="overflow-x-auto">
//             <table className="w-full">
//               <thead>
//                 <tr className="border-b border-white/5">
//                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Staff Name</th>
//                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Role</th>
//                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Base Salary</th>
//                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Allowances</th>
//                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Deductions</th>
//                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Net Amount</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {staffLoading ? (
//                   <tr><td colSpan={6} className="text-center py-10"><Loader2 className="w-6 h-6 animate-spin mx-auto text-indigo-500" /></td></tr>
//                 ) : staffMembers.length === 0 ? (
//                   <tr><td colSpan={6} className="text-center py-12 text-gray-500">No staff setup yet.</td></tr>
//                 ) : (
//                   staffMembers.map(s => (
//                     <tr key={s._id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
//                       <td className="px-6 py-4 font-semibold text-white">{s.userId.name}</td>
//                       <td className="px-6 py-4 text-sm text-gray-400 font-bold uppercase">{s.staffType}</td>
//                       <td className="px-6 py-4 text-sm text-gray-300 font-mono">${s.salary || 0}</td>
//                       <td className="px-6 py-4 text-sm text-gray-500 font-mono">—</td>
//                       <td className="px-6 py-4 text-sm text-gray-500 font-mono">—</td>
//                       <td className="px-6 py-4 text-sm text-indigo-400 font-mono font-bold">${s.salary || 0}</td>
//                     </tr>
//                   ))
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </GlassCard>
//       )}

//       {activeTab === 'advances' && (
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//           <GlassCard className="p-6">
//             <h3 className="font-bold text-white text-lg mb-4">Record Dues & Penalties</h3>
//             <p className="text-xs text-gray-400 mb-6 leading-relaxed">
//               Add financial records against staff members for the current billing cycle. These will be added as line items in payroll calculation.
//             </p>
//             <button
//               onClick={() => setShowDueModal(true)}
//               className="py-3 px-5 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all"
//             >
//               Add Due Record
//             </button>
//           </GlassCard>

//           <GlassCard className="p-6">
//             <h3 className="font-bold text-white text-lg mb-4">Salary Advance Requests</h3>
//             <p className="text-xs text-gray-400 mb-6 leading-relaxed">
//               Staff members can request advance salary components. Management can review and log payouts.
//             </p>
//             <button
//               onClick={() => setShowAdvanceModal(true)}
//               className="py-3 px-5 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all"
//             >
//               Request Advance Payout
//             </button>
//           </GlassCard>
//         </div>
//       )}

//       {activeTab === 'runs' && (
//         <GlassCard className="p-8 max-w-xl mx-auto text-center border border-white/10">
//           <DollarSign className="w-16 h-16 text-indigo-400 mx-auto mb-6" />
//           <h2 className="text-2xl font-bold text-white mb-2">Execute Payroll Cycle</h2>
//           <p className="text-gray-400 text-sm mb-6 leading-relaxed max-w-md mx-auto">
//             This will calculate monthly dues, adjust active advance approvals, apply deductions, and generate immutable payroll transactions for all active staff in the branch.
//           </p>

//           <div className="flex gap-4 items-center justify-center mb-8">
//             <div className="space-y-1">
//               <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest text-left">Month</label>
//               <select
//                 value={selectedMonth}
//                 onChange={e => setSelectedMonth(Number(e.target.value))}
//                 className="px-4 py-2.5 bg-[#111827] border border-white/10 rounded-xl text-white text-sm"
//               >
//                 {[...Array(12)].map((_, i) => <option key={i+1} value={i+1}>{new Date(2000, i).toLocaleString('default', { month: 'long' })}</option>)}
//               </select>
//             </div>
//             <div className="space-y-1">
//               <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest text-left">Year</label>
//               <select
//                 value={selectedYear}
//                 onChange={e => setSelectedYear(Number(e.target.value))}
//                 className="px-4 py-2.5 bg-[#111827] border border-white/10 rounded-xl text-white text-sm"
//               >
//                 {[2025, 2026, 2027].map(yr => <option key={yr} value={yr}>{yr}</option>)}
//               </select>
//             </div>
//           </div>

//           <button
//             onClick={handleRunPayroll}
//             disabled={generatePayrollMutation.isPending}
//             className="w-full max-w-sm py-4 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white rounded-2xl shadow-xl transition-all font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 mx-auto"
//           >
//             {generatePayrollMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
//             Generate Ledger
//           </button>
//         </GlassCard>
//       )}

//       {/* Salary Profile Modal */}
//       {showProfileModal && (
//         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
//           <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowProfileModal(false)} />
//           <GlassCard className="relative w-full max-w-md p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
//             <h2 className="text-xl font-black text-white mb-6">Setup Salary Profile</h2>
//             <form onSubmit={handleProfileSubmit} className="space-y-4">
//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Select Staff</label>
//                 <select name="staffId" required className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white">
//                   <option value="">Choose staff...</option>
//                   {staffMembers.map(s => <option key={s._id} value={s._id}>{s.userId.name} (${s.salary}/mo)</option>)}
//                 </select>
//               </div>
//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Base Salary ($)</label>
//                 <input name="baseSalary" type="number" required className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white" />
//               </div>
//               <div className="grid grid-cols-2 gap-4">
//                 <div className="space-y-1">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Allowances ($)</label>
//                   <input name="allowances" type="number" defaultValue="0" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white" />
//                 </div>
//                 <div className="space-y-1">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Deductions ($)</label>
//                   <input name="deductions" type="number" defaultValue="0" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white" />
//                 </div>
//               </div>
//               <div className="grid grid-cols-2 gap-4">
//                 <div className="space-y-1">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Bank Name</label>
//                   <input name="bankName" placeholder="e.g., Chase" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white" />
//                 </div>
//                 <div className="space-y-1">
//                   <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Bank Account</label>
//                   <input name="bankAccount" placeholder="e.g., 123456789" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white" />
//                 </div>
//               </div>
//               <button type="submit" disabled={createProfileMutation.isPending} className="w-full py-3.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-bold text-sm mt-4 flex items-center justify-center gap-2">
//                 {createProfileMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
//                 SAVE COMPENSATION PROFILE
//               </button>
//             </form>
//           </GlassCard>
//         </div>
//       )}

//       {/* Advance Modal */}
//       {showAdvanceModal && (
//         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
//           <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowAdvanceModal(false)} />
//           <GlassCard className="relative w-full max-w-md p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
//             <h2 className="text-xl font-black text-white mb-6">Request Salary Advance</h2>
//             <form onSubmit={handleAdvanceSubmit} className="space-y-4">
//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Select Staff</label>
//                 <select name="staffId" required className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white">
//                   <option value="">Choose staff...</option>
//                   {staffMembers.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
//                 </select>
//               </div>
//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Advance Amount ($)</label>
//                 <input name="amount" type="number" required className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white" />
//               </div>
//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Reason / Memo</label>
//                 <textarea name="reason" required className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white h-24 resize-none" />
//               </div>
//               <button type="submit" disabled={requestAdvanceMutation.isPending} className="w-full py-3.5 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl font-bold text-sm mt-4 flex items-center justify-center gap-2">
//                 {requestAdvanceMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
//                 LOG PAYOUT REQUEST
//               </button>
//             </form>
//           </GlassCard>
//         </div>
//       )}

//       {/* Due Modal */}
//       {showDueModal && (
//         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
//           <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowDueModal(false)} />
//           <GlassCard className="relative w-full max-w-md p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
//             <h2 className="text-xl font-black text-white mb-6">Record Due / Adjustment</h2>
//             <form onSubmit={handleDueSubmit} className="space-y-4">
//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Select Staff</label>
//                 <select name="staffId" required className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white">
//                   <option value="">Choose staff...</option>
//                   {staffMembers.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
//                 </select>
//               </div>
//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Adjustment Type</label>
//                 <select name="type" required className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white">
//                   <option value="bonus">Bonus Payout (+)</option>
//                   <option value="deduction">Pre-Tax Deduction (-)</option>
//                   <option value="penalty">Disciplinary Penalty (-)</option>
//                   <option value="other">Other (+/-)</option>
//                 </select>
//               </div>
//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Amount ($)</label>
//                 <input name="amount" type="number" required className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white" />
//               </div>
//               <div className="space-y-1">
//                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Description</label>
//                 <textarea name="description" required className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white h-20 resize-none" placeholder="Reason for adjustment..." />
//               </div>
//               <button type="submit" disabled={addDueMutation.isPending} className="w-full py-3.5 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl font-bold text-sm mt-4 flex items-center justify-center gap-2">
//                 {addDueMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
//                 RECORD TRANSACTION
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
  Wallet,
  DollarSign,
  Calendar,
  RefreshCw,
  Loader2,
  ArrowUpRight,
  PlusCircle,
  Banknote,
  Calculator,
  Clock3,
  BadgeDollarSign,
  Search,
  CheckCircle2,
  TriangleAlert,
  ReceiptText,
  X,
  ShieldCheck,
} from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import { useBranch } from '../context/BranchContext';
import { useStaffList } from '../hooks/staff';
import {
  useCreateSalaryProfile,
  useRequestAdvance,
  useReviewAdvance,
  useAddStaffDue,
  useGeneratePayroll,
  usePayrollPayments,
  usePayrollSummary,
  useMarkPayrollPaid,
} from '../hooks/payroll';

function currentPeriod() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function money(v: number) {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    maximumFractionDigits: 2,
  }).format(Number(v || 0));
}

function formatDate(value?: string) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-PK', {
    timeZone: 'Asia/Karachi',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d);
}

function statLabel(count: number) {
  return count > 0 ? String(count) : '0';
}

function safeText(value: any, fallback = '—') {
  if (!value) return fallback;
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && value?.name) return value.name;
  return fallback;
}

const TabButton = ({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) => (
  <button
    onClick={onClick}
    className={`pb-4 text-sm font-black uppercase tracking-wider transition-all relative ${
      active ? 'text-white' : 'text-gray-500 hover:text-gray-300'
    }`}
  >
    {label}
    {active && (
      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,1)]" />
    )}
  </button>
);

export const PayrollView = () => {
  const branchCtx = useBranch() as any;
  const selectedBranchId = branchCtx.selectedBranchId as string | undefined;
  const selectedBranchName = branchCtx.selectedBranchName as string | undefined;
  const branchLocked = !!selectedBranchId && selectedBranchId !== 'all';

  const [activeTab, setActiveTab] = useState<'overview' | 'payments' | 'operations'>('overview');
  const [selectedPeriod, setSelectedPeriod] = useState(currentPeriod());

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showAdvanceModal, setShowAdvanceModal] = useState(false);
  const [showDueModal, setShowDueModal] = useState(false);
  const [search, setSearch] = useState('');

  const { data: staffData, isLoading: staffLoading } = useStaffList(
    { limit: 100 },
    branchLocked ? selectedBranchId : undefined,
  );
  const staffMembers = staffData?.staff || [];

  const summaryQuery = usePayrollSummary(selectedPeriod, branchLocked);
  const paymentsQuery = usePayrollPayments({ page: 1, limit: 50, sortBy: 'period', sortOrder: 'desc' });

  const createProfileMutation = useCreateSalaryProfile();
  const requestAdvanceMutation = useRequestAdvance();
  const reviewAdvanceMutation = useReviewAdvance();
  const addDueMutation = useAddStaffDue();
  const generatePayrollMutation = useGeneratePayroll();
  const markPaidMutation = useMarkPayrollPaid();

  const payments = paymentsQuery.data?.data || [];

  const filteredStaff = useMemo(() => {
    const q = search.toLowerCase();
    return staffMembers.filter((s: any) => {
      const name = safeText(s?.name || s?.userId?.name || s?.userId?.email || '').toLowerCase();
      const code = safeText(s?.employeeCode || '').toLowerCase();
      const role = safeText(s?.role || s?.userId?.role || '').toLowerCase();
      return `${name} ${code} ${role}`.includes(q);
    });
  }, [search, staffMembers]);

  const filteredPayments = useMemo(() => {
    const q = search.toLowerCase();
    return payments.filter((p: any) => {
      const name = safeText(p?.staffProfileId?.name || p?.userId?.name || '').toLowerCase();
      const code = safeText(p?.staffProfileId?.employeeCode || '').toLowerCase();
      return `${name} ${code} ${p.period}`.toLowerCase().includes(q);
    });
  }, [payments, search]);

  const summary = summaryQuery.data || { totalPayable: 0, paidCount: 0, pendingCount: 0 };

  const handleProfileSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);

    const payload = {
      staffProfileId: String(fd.get('staffProfileId') || ''),
      salaryType: String(fd.get('salaryType') || 'monthly') as any,
      baseAmount: Number(fd.get('baseAmount') || 0),
      standardHoursPerDay: Number(fd.get('standardHoursPerDay') || 8),
      paymentMethod: String(fd.get('paymentMethod') || 'cash') as any,
      bankName: String(fd.get('bankName') || '').trim() || undefined,
      accountTitle: String(fd.get('accountTitle') || '').trim() || undefined,
      accountNumber: String(fd.get('accountNumber') || '').trim() || undefined,
      iban: String(fd.get('iban') || '').trim() || undefined,
    };

    if (!payload.staffProfileId || !payload.baseAmount) return;

    await createProfileMutation.mutateAsync(payload);
    setShowProfileModal(false);
    e.currentTarget.reset();
  };

  const handleAdvanceSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);

    const payload = {
      staffProfileId: String(fd.get('staffProfileId') || ''),
      amount: Number(fd.get('amount') || 0),
      reason: String(fd.get('reason') || '').trim(),
    };

    if (!payload.staffProfileId || !payload.amount || !payload.reason) return;

    await requestAdvanceMutation.mutateAsync(payload);
    setShowAdvanceModal(false);
    e.currentTarget.reset();
  };

  const handleDueSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);

    const payload = {
      staffProfileId: String(fd.get('staffProfileId') || ''),
      dueType: String(fd.get('dueType') || 'other') as any,
      description: String(fd.get('description') || '').trim(),
      totalAmount: Number(fd.get('totalAmount') || 0),
    };

    if (!payload.staffProfileId || !payload.totalAmount || !payload.description) return;

    await addDueMutation.mutateAsync(payload);
    setShowDueModal(false);
    e.currentTarget.reset();
  };

  const handleRunPayroll = async () => {
    if (!branchLocked) {
      return;
    }

    await generatePayrollMutation.mutateAsync({
      period: selectedPeriod,
    });
  };

  const cards = [
    {
      label: 'Net Payable',
      value: money(summary.totalPayable || 0),
      icon: Wallet,
      tone: 'bg-indigo-500/10 text-indigo-300',
    },
    {
      label: 'Paid',
      value: statLabel(summary.paidCount || 0),
      icon: BadgeDollarSign,
      tone: 'bg-emerald-500/10 text-emerald-300',
    },
    {
      label: 'Pending',
      value: statLabel(summary.pendingCount || 0),
      icon: Clock3,
      tone: 'bg-amber-500/10 text-amber-300',
    },
    {
      label: 'Branch',
      value: selectedBranchName || 'Selected branch',
      icon: Banknote,
      tone: 'bg-purple-500/10 text-purple-300',
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Payroll Operations</h1>
          <p className="text-gray-400 font-medium mt-1 max-w-3xl">
            Automatic payroll from attendance, late minutes, overtime, leave, advances, and dues.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => setShowDueModal(true)}
            className="flex items-center px-4 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl transition-all font-bold text-xs uppercase tracking-wider"
          >
            <PlusCircle className="w-4 h-4 mr-1.5 text-purple-400" />
            Record Due
          </button>
          <button
            onClick={() => setShowAdvanceModal(true)}
            className="flex items-center px-4 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl transition-all font-bold text-xs uppercase tracking-wider"
          >
            <ArrowUpRight className="w-4 h-4 mr-1.5 text-amber-400" />
            Advance Request
          </button>
          <button
            onClick={() => setShowProfileModal(true)}
            className="flex items-center px-5 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white rounded-2xl shadow-xl shadow-indigo-500/20 transition-all font-black text-sm uppercase tracking-wider"
          >
            <Wallet className="w-4 h-4 mr-2" />
            Setup Profile
          </button>
        </div>
      </div>

      {!branchLocked && (
        <GlassCard className="p-4 border border-amber-400/20 bg-amber-400/10 text-amber-200">
          Select one branch first. Payroll stays branch-scoped and cannot mix across branches.
        </GlassCard>
      )}

      <GlassCard className="p-4 flex flex-col xl:flex-row gap-4 items-center">
        <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl">
          <Calendar className="w-4 h-4 text-indigo-400" />
          <input
            type="month"
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="bg-transparent text-white text-sm outline-none"
          />
        </div>

        <div className="flex-1 relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input
            type="text"
            placeholder="Search staff, code, or payroll period..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500/50 transition-all"
          />
        </div>

        <button
          onClick={() => {
            summaryQuery.refetch();
            paymentsQuery.refetch();
          }}
          className="flex items-center px-5 py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-2xl transition-all font-bold text-sm"
        >
          <RefreshCw className={`w-5 h-5 mr-2 ${summaryQuery.isFetching || paymentsQuery.isFetching ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </GlassCard>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <GlassCard key={card.label} className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">{card.label}</p>
                  <p className="text-lg font-black text-white mt-1">{card.value}</p>
                </div>
                <div className={`p-3 rounded-xl ${card.tone}`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>

      <div className="flex border-b border-white/5 gap-6">
        <TabButton active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} label="Overview" />
        <TabButton active={activeTab === 'payments'} onClick={() => setActiveTab('payments')} label="Payments" />
        <TabButton active={activeTab === 'operations'} onClick={() => setActiveTab('operations')} label="Operations" />
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-black text-white">Branch Payroll Summary</h2>
                <p className="text-sm text-gray-400 mt-1">Current period: {selectedPeriod}</p>
              </div>
              <div className="p-3 rounded-xl bg-indigo-500/10">
                <Calculator className="w-6 h-6 text-indigo-300" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs uppercase tracking-widest text-gray-500">Total Payable</p>
                <p className="text-2xl font-black text-white mt-2">{money(summary.totalPayable || 0)}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs uppercase tracking-widest text-gray-500">Paid Count</p>
                <p className="text-2xl font-black text-emerald-300 mt-2">{summary.paidCount || 0}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs uppercase tracking-widest text-gray-500">Pending Count</p>
                <p className="text-2xl font-black text-amber-300 mt-2">{summary.pendingCount || 0}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs uppercase tracking-widest text-gray-500">Selected Branch</p>
                <p className="text-sm font-black text-white mt-2">{selectedBranchName || '—'}</p>
              </div>
            </div>

            <div className="mt-5 p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20">
              <div className="flex items-center gap-2 text-indigo-300 text-xs font-black uppercase tracking-widest mb-2">
                <ShieldCheck className="w-4 h-4" />
                Payroll Rules
              </div>
              <p className="text-sm text-gray-300 leading-relaxed">
                Late minutes, overtime, paid/unpaid leave, half-day deduction, advances, and dues are
                now calculated from attendance and payment records. The payroll run stores an immutable
                snapshot so every payment can be audited later.
              </p>
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-black text-white">Fast Actions</h2>
                <p className="text-sm text-gray-400 mt-1">Common payroll workflows</p>
              </div>
              <div className="p-3 rounded-xl bg-purple-500/10">
                <ReceiptText className="w-6 h-6 text-purple-300" />
              </div>
            </div>

            <div className="grid gap-4">
              <button
                onClick={() => setShowProfileModal(true)}
                className="w-full flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4 hover:bg-white/[0.07] transition-all"
              >
                <div className="text-left">
                  <p className="font-black text-white">Create Salary Profile</p>
                  <p className="text-xs text-gray-400 mt-1">Base amount, salary type, bank details</p>
                </div>
                <Wallet className="w-5 h-5 text-indigo-300" />
              </button>

              <button
                onClick={() => setShowAdvanceModal(true)}
                className="w-full flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4 hover:bg-white/[0.07] transition-all"
              >
                <div className="text-left">
                  <p className="font-black text-white">Request Advance</p>
                  <p className="text-xs text-gray-400 mt-1">Post a salary advance request</p>
                </div>
                <ArrowUpRight className="w-5 h-5 text-amber-300" />
              </button>

              <button
                onClick={() => setShowDueModal(true)}
                className="w-full flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4 hover:bg-white/[0.07] transition-all"
              >
                <div className="text-left">
                  <p className="font-black text-white">Record Due / Adjustment</p>
                  <p className="text-xs text-gray-400 mt-1">Bonus, deduction, penalty, other</p>
                </div>
                <PlusCircle className="w-5 h-5 text-purple-300" />
              </button>

              <button
                onClick={handleRunPayroll}
                disabled={generatePayrollMutation.isPending || !branchLocked}
                className="w-full flex items-center justify-between rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-4 hover:bg-indigo-500/15 transition-all disabled:opacity-50"
              >
                <div className="text-left">
                  <p className="font-black text-white">Generate Payroll</p>
                  <p className="text-xs text-gray-400 mt-1">Runs the current selected period</p>
                </div>
                {generatePayrollMutation.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin text-indigo-300" />
                ) : (
                  <Calculator className="w-5 h-5 text-indigo-300" />
                )}
              </button>
            </div>
          </GlassCard>
        </div>
      )}

      {activeTab === 'payments' && (
        <GlassCard className="overflow-hidden">
          <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">Payroll Payments</h2>
              <p className="text-xs text-gray-400 mt-1">Immutable salary runs and payout status</p>
            </div>
            {paymentsQuery.isFetching && <Loader2 className="w-5 h-5 animate-spin text-indigo-400" />}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Staff</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Period</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Gross</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Deductions</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Net</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody>
                {paymentsQuery.isLoading ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto text-indigo-500" />
                    </td>
                  </tr>
                ) : filteredPayments.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-gray-500">
                      No payroll payments found.
                    </td>
                  </tr>
                ) : (
                  filteredPayments.map((p: any) => {
                    const staffName = safeText(p?.staffProfileId?.name || p?.userId?.name || 'Unknown');
                    const staffCode = safeText(p?.staffProfileId?.employeeCode || '—');
                    const status =
                      p.status === 'paid'
                        ? 'text-emerald-300 bg-emerald-500/10 border-emerald-500/20'
                        : p.status === 'pending'
                          ? 'text-amber-300 bg-amber-500/10 border-amber-500/20'
                          : 'text-gray-300 bg-white/5 border-white/10';

                    return (
                      <tr key={p._id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-semibold text-white">{staffName}</div>
                          <div className="text-xs text-gray-400">{staffCode}</div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-300 font-mono">{p.period}</td>
                        <td className="px-6 py-4 text-sm text-gray-300 font-mono">{money(p.grossPay || 0)}</td>
                        <td className="px-6 py-4 text-sm text-gray-300 font-mono">{money(p.totalDeductions || 0)}</td>
                        <td className="px-6 py-4 text-sm text-indigo-300 font-mono font-bold">{money(p.netPayable || 0)}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider border ${status}`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {p.status !== 'paid' ? (
                            <button
                              onClick={() =>
                                markPaidMutation.mutate({
                                  id: p._id,
                                  referenceNumber: `PAY-${Date.now()}`,
                                })
                              }
                              className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-bold text-xs uppercase tracking-wider"
                            >
                              Mark Paid
                            </button>
                          ) : (
                            <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase tracking-wider">
                              <CheckCircle2 className="w-4 h-4" />
                              Paid
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}

      {activeTab === 'operations' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <GlassCard className="p-6">
            <h3 className="font-black text-white text-lg mb-4">Staff Ledger</h3>
            <p className="text-xs text-gray-400 mb-5">
              Use this section to onboard salary profiles, advances, and dues.
            </p>

            <div className="space-y-3 max-h-[460px] overflow-auto pr-1">
              {staffLoading ? (
                <div className="py-10 text-center">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto text-indigo-500" />
                </div>
              ) : filteredStaff.length === 0 ? (
                <div className="py-10 text-center text-gray-500">No staff found.</div>
              ) : (
                filteredStaff.map((s: any) => (
                  <div
                    key={s._id}
                    className="rounded-2xl border border-white/10 bg-white/5 p-4 flex items-start justify-between gap-4"
                  >
                    <div>
                      <div className="font-bold text-white">{s.name || s.userId?.name || 'Unknown'}</div>
                      <div className="text-xs text-gray-400 mt-1">
                        {s.employeeCode || '—'} • {s.role || s.userId?.role || 'other'}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        Shift: {s.currentShift?.shift?.name || 'No active shift'}
                      </div>
                    </div>
                    <div className="text-right text-xs text-gray-400">
                      <div>{s.status || 'active'}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <h3 className="font-black text-white text-lg mb-4">Payroll Rule Status</h3>
            <div className="space-y-3 text-sm text-gray-300">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center gap-2 text-emerald-300 font-bold uppercase tracking-wider text-xs">
                  <CheckCircle2 className="w-4 h-4" />
                  Automatic
                </div>
                <p className="mt-2 text-gray-300">
                  Late, overtime, half-day, unpaid leave, advances, and dues are all stored in the
                  payroll record.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center gap-2 text-amber-300 font-bold uppercase tracking-wider text-xs">
                  <TriangleAlert className="w-4 h-4" />
                  Branch Locked
                </div>
                <p className="mt-2 text-gray-300">
                  Payroll actions are disabled until a branch is selected. That keeps every record
                  tenant-safe.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center gap-2 text-indigo-300 font-bold uppercase tracking-wider text-xs">
                  <ReceiptText className="w-4 h-4" />
                  Audit Ready
                </div>
                <p className="mt-2 text-gray-300">
                  Every payment can be marked paid later with a reference number and tracked by period.
                </p>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <h3 className="font-black text-white text-lg mb-4">Generate Payroll</h3>
            <p className="text-xs text-gray-400 mb-5">
              Runs the payroll engine for the selected period and branch.
            </p>

            <div className="space-y-4">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">
                  Selected Period
                </label>
                <input
                  type="month"
                  value={selectedPeriod}
                  onChange={(e) => setSelectedPeriod(e.target.value)}
                  className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
                />
              </div>

              <button
                onClick={handleRunPayroll}
                disabled={generatePayrollMutation.isPending || !branchLocked}
                className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white rounded-2xl shadow-xl transition-all font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {generatePayrollMutation.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4" />
                )}
                Generate Ledger
              </button>
            </div>
          </GlassCard>
        </div>
      )}

      {showProfileModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowProfileModal(false)} />
          <GlassCard className="relative w-full max-w-2xl p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-black text-white">Setup Salary Profile</h2>
                <p className="text-sm text-gray-400 mt-1">Connect staff compensation to payroll engine</p>
              </div>
              <button onClick={() => setShowProfileModal(false)} className="p-2 text-gray-500 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Select Staff</label>
                  <select
                    name="staffProfileId"
                    required
                    className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
                  >
                    <option value="">Choose staff...</option>
                    {staffMembers.map((s: any) => (
                      <option key={s._id} value={s._id}>
                        {s.name || s.userId?.name || 'Unknown'} ({s.employeeCode || '—'})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Salary Type</label>
                  <select
                    name="salaryType"
                    defaultValue="monthly"
                    required
                    className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="daily">Daily</option>
                    <option value="hourly">Hourly</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Base Amount</label>
                  <input
                    name="baseAmount"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                    placeholder="e.g. 60000"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                    Standard Hours / Day
                  </label>
                  <input
                    name="standardHoursPerDay"
                    type="number"
                    min="1"
                    max="24"
                    defaultValue="8"
                    required
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Payment Method</label>
                  <select
                    name="paymentMethod"
                    defaultValue="cash"
                    className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
                  >
                    <option value="cash">Cash</option>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="cheque">Cheque</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Bank Name</label>
                  <input
                    name="bankName"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                    placeholder="Optional"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Account Title</label>
                  <input
                    name="accountTitle"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                    placeholder="Optional"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Account Number</label>
                  <input
                    name="accountNumber"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                    placeholder="Optional"
                  />
                </div>

                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">IBAN</label>
                  <input
                    name="iban"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                    placeholder="Optional"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={createProfileMutation.isPending}
                className="w-full py-3.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-bold text-sm mt-4 flex items-center justify-center gap-2"
              >
                {createProfileMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                SAVE COMPENSATION PROFILE
              </button>
            </form>
          </GlassCard>
        </div>
      )}

      {showAdvanceModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowAdvanceModal(false)} />
          <GlassCard className="relative w-full max-w-md p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-black text-white">Request Salary Advance</h2>
                <p className="text-sm text-gray-400 mt-1">Post an advance request into payroll</p>
              </div>
              <button onClick={() => setShowAdvanceModal(false)} className="p-2 text-gray-500 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAdvanceSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Select Staff</label>
                <select
                  name="staffProfileId"
                  required
                  className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
                >
                  <option value="">Choose staff...</option>
                  {staffMembers.map((s: any) => (
                    <option key={s._id} value={s._id}>
                      {s.name || s.userId?.name || 'Unknown'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Advance Amount</label>
                <input
                  name="amount"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Reason / Memo</label>
                <textarea
                  name="reason"
                  required
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white h-24 resize-none"
                  placeholder="Reason for advance..."
                />
              </div>

              <button
                type="submit"
                disabled={requestAdvanceMutation.isPending}
                className="w-full py-3.5 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl font-bold text-sm mt-4 flex items-center justify-center gap-2"
              >
                {requestAdvanceMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                LOG PAYOUT REQUEST
              </button>
            </form>
          </GlassCard>
        </div>
      )}

      {showDueModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowDueModal(false)} />
          <GlassCard className="relative w-full max-w-md p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-black text-white">Record Due / Adjustment</h2>
                <p className="text-sm text-gray-400 mt-1">Bonus, deduction, penalty, or other adjustment</p>
              </div>
              <button onClick={() => setShowDueModal(false)} className="p-2 text-gray-500 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleDueSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Select Staff</label>
                <select
                  name="staffProfileId"
                  required
                  className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
                >
                  <option value="">Choose staff...</option>
                  {staffMembers.map((s: any) => (
                    <option key={s._id} value={s._id}>
                      {s.name || s.userId?.name || 'Unknown'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Adjustment Type</label>
                <select
                  name="dueType"
                  defaultValue="other"
                  required
                  className="w-full px-4 py-3 bg-[#111827] border border-white/10 rounded-xl text-white"
                >
                  <option value="other">Other</option>
                  <option value="uniform">Uniform</option>
                  <option value="food">Food</option>
                  <option value="damage">Damage</option>
                  <option value="loan">Loan</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Amount</label>
                <input
                  name="totalAmount"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Description</label>
                <textarea
                  name="description"
                  required
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white h-20 resize-none"
                  placeholder="Reason for adjustment..."
                />
              </div>

              <button
                type="submit"
                disabled={addDueMutation.isPending}
                className="w-full py-3.5 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl font-bold text-sm mt-4 flex items-center justify-center gap-2"
              >
                {addDueMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                RECORD TRANSACTION
              </button>
            </form>
          </GlassCard>
        </div>
      )}
    </div>
  );
};