import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BadgeDollarSign,
  Banknote,
  Calendar,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  Calculator,
  HandCoins,
  Loader2,
  PlusCircle,
  ReceiptText,
  RefreshCw,
  Search,
  ShieldCheck,
  TriangleAlert,
  UserRound,
  Wallet,
  X,
} from 'lucide-react';
import { isAxiosError } from 'axios';
import toast from 'react-hot-toast';
import { useBranch } from '../context/BranchContext';
import { GlassCard } from '../components/ui/Cards';
import { useStaffList } from '../hooks/staff';
import { PayrollStaffDetailCard } from '../components/Payroll/PayrollStaffDetailCard';
import { PayrollSetupProfileModal } from '../components/Payroll/PayrollSetupProfileModal';
import {
  useAddStaffDue,
  useCreateSalaryProfile,
  useGeneratePayroll,
  useMarkPayrollPaid,
  usePayrollAdvances,
  usePayrollDues,
  usePayrollPayments,
  usePayrollSalaryProfiles,
  usePayrollSummary,
  useRequestAdvance,
  useReviewAdvance,
  usePayrollSalaryProfile,
} from '../hooks/payroll';

type AnyObj = Record<string, any>;
type TabKey = 'overview' | 'payments' | 'advances' | 'profiles' | 'dues' | 'operations';

function currentPeriod() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function roundMoney(value: unknown) {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? Math.round(n) : 0;
}

function money(value: unknown) {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    maximumFractionDigits: 0,
  }).format(roundMoney(value));
}

function formatDate(value?: string | Date) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-PK', {
    timeZone: 'Asia/Karachi',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d);
}

function safeText(value: any, fallback = '—') {
  if (value === null || value === undefined || value === '') return fallback;
  if (typeof value === 'string') return value;
  if (typeof value === 'number') return String(value);
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return value?.name || value?.employeeCode || value?.email || value?.label || fallback;
}

function getEntityId(value: any) {
  return String(value?._id || value?.id || value || '');
}

function badgeClass(status?: string) {
  const s = String(status || '').toLowerCase();
  if (['paid', 'approved', 'settled', 'active', 'present'].includes(s)) {
    return 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300';
  }
  if (['pending', 'processing', 'on_leave'].includes(s)) {
    return 'border-amber-500/20 bg-amber-500/10 text-amber-300';
  }
  if (['rejected', 'failed', 'cancelled', 'terminated', 'suspended'].includes(s)) {
    return 'border-rose-500/20 bg-rose-500/10 text-rose-300';
  }
  return 'border-white/10 bg-white/5 text-gray-300';
}

function TabButton({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`relative pb-4 text-sm font-black uppercase tracking-[0.22em] transition ${
        active ? 'text-white' : 'text-gray-500 hover:text-gray-300'
      }`}
    >
      {label}
      {active && (
        <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.8)]" />
      )}
    </button>
  );
}

function MetricCard({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: React.ReactNode;
  icon: React.ComponentType<any>;
  tone: string;
}) {
  return (
    <GlassCard className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-gray-500">{label}</div>
          <div className="mt-2 text-xl font-black text-white">{value}</div>
        </div>
        <div className={`rounded-2xl p-3 ${tone}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </GlassCard>
  );
}

function SectionHeader({
  icon: Icon,
  title,
  subtitle,
  right,
}: {
  icon: React.ComponentType<any>;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div>
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.24em] text-gray-400">
          <Icon className="h-4 w-4" />
          {title}
        </div>
        {subtitle ? <p className="mt-1 text-sm text-gray-400">{subtitle}</p> : null}
      </div>
      {right}
    </div>
  );
}

function EmptyState({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-center">
      <div className="text-lg font-black text-white">{title}</div>
      {subtitle ? <div className="mt-2 text-sm text-gray-400">{subtitle}</div> : null}
    </div>
  );
}

export function PayrollView() {
  const branchCtx = useBranch() as any;
  const selectedBranchId = branchCtx.selectedBranchId as string | undefined;
  const selectedBranchName = branchCtx.selectedBranchName as string | undefined;
  const branchLocked = !!selectedBranchId && selectedBranchId !== 'all';

  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [selectedPeriod, setSelectedPeriod] = useState(currentPeriod());
  const [search, setSearch] = useState('');
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showAdvanceModal, setShowAdvanceModal] = useState(false);
  const [showDueModal, setShowDueModal] = useState(false);
  const [selectedStaffDetail, setSelectedStaffDetail] = useState<AnyObj | null>(null);

  const { data: staffData, isLoading: staffLoading } = useStaffList(
    { limit: 100 },
    branchLocked ? selectedBranchId : undefined,
  );
  const staffMembers = staffData?.staff || [];

  const summaryQuery = usePayrollSummary(selectedPeriod, branchLocked);
  const paymentsQuery = usePayrollPayments({
    page: 1,
    limit: 100,
    sortBy: 'period',
    sortOrder: 'desc',
    period: selectedPeriod,
  });
  const advancesQuery = usePayrollAdvances({
    page: 1,
    limit: 100,
    sortBy: 'requestDate',
    sortOrder: 'desc',
  });
  const profilesQuery = usePayrollSalaryProfiles({
    page: 1,
    limit: 100,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });
  const duesQuery = usePayrollDues({
    page: 1,
    limit: 100,
    sortBy: 'incurredDate',
    sortOrder: 'desc',
  });

  const summary = summaryQuery.data || {
    totalPayable: 0,
    paidCount: 0,
    pendingCount: 0,
    totalGross: 0,
    totalDeductions: 0,
    totalAdvanceDeduction: 0,
    totalOtherDuesDeduction: 0,
  };

  const canManage = branchLocked && summaryQuery.data?.canManage === true;
  const payments = paymentsQuery.data?.data || [];
  const advances = advancesQuery.data?.data || [];
  const profiles = profilesQuery.data?.data || [];
  const dues = duesQuery.data?.data || [];

  const selectedStaffForPayroll = useMemo(
    () => staffMembers.find((s: any) => getEntityId(s) === getEntityId(selectedStaffDetail)) || null,
    [staffMembers, selectedStaffDetail],
  );

  const selectedPayrollProfile = useMemo(() => {
    if (!selectedStaffDetail) return null;
    return (
      profiles.find(
        (p: any) => String(p?.staffProfileId?._id || p?.staffProfileId) === String(selectedStaffDetail._id),
      ) || null
    );
  }, [profiles, selectedStaffDetail]);

  const selectedStaffPayrollPayment = useMemo(() => {
    if (!selectedStaffDetail?._id) return null;
    return (
      payments.find(
        (p: any) =>
          String(p?.staffProfileId?._id || p?.staffProfileId) === String(selectedStaffDetail._id) &&
          String(p?.period || '') === String(selectedPeriod),
      ) ||
      payments.find(
        (p: any) => String(p?.staffProfileId?._id || p?.staffProfileId) === String(selectedStaffDetail._id),
      ) ||
      null
    );
  }, [payments, selectedStaffDetail, selectedPeriod]);

  const selectedBranchNote = branchLocked ? selectedBranchName || selectedBranchId || 'Selected branch' : 'All branches';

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
      const period = String(p?.period || '').toLowerCase();
      const status = String(p?.status || '').toLowerCase();
      return `${name} ${code} ${period} ${status}`.includes(q);
    });
  }, [payments, search]);

  const filteredAdvances = useMemo(() => {
    const q = search.toLowerCase();
    return advances.filter((a: any) => {
      const name = safeText(a?.staffProfileId?.name || a?.userId?.name || '').toLowerCase();
      const code = safeText(a?.staffProfileId?.employeeCode || '').toLowerCase();
      const reason = String(a?.reason || '').toLowerCase();
      const status = String(a?.status || '').toLowerCase();
      return `${name} ${code} ${reason} ${status}`.includes(q);
    });
  }, [advances, search]);

  const filteredProfiles = useMemo(() => {
    const q = search.toLowerCase();
    return profiles.filter((p: any) => {
      const name = safeText(p?.staffProfileId?.name || p?.userId?.name || '').toLowerCase();
      const code = safeText(p?.staffProfileId?.employeeCode || '').toLowerCase();
      const type = String(p?.salaryType || '').toLowerCase();
      return `${name} ${code} ${type}`.includes(q);
    });
  }, [profiles, search]);

  const filteredDues = useMemo(() => {
    const q = search.toLowerCase();
    return dues.filter((d: any) => {
      const name = safeText(d?.staffProfileId?.name || d?.userId?.name || '').toLowerCase();
      const code = safeText(d?.staffProfileId?.employeeCode || '').toLowerCase();
      const type = String(d?.dueType || '').toLowerCase();
      const desc = String(d?.description || '').toLowerCase();
      return `${name} ${code} ${type} ${desc}`.includes(q);
    });
  }, [dues, search]);

  const createProfileMutation = useCreateSalaryProfile();
  const requestAdvanceMutation = useRequestAdvance();
  const reviewAdvanceMutation = useReviewAdvance();
  const addDueMutation = useAddStaffDue();
  const generatePayrollMutation = useGeneratePayroll();
  const markPaidMutation = useMarkPayrollPaid();

  const refreshAll = () => {
    summaryQuery.refetch();
    paymentsQuery.refetch();
    advancesQuery.refetch();
    profilesQuery.refetch();
    duesQuery.refetch();
  };

  const handleRunPayroll = async () => {
    if (!branchLocked) {
      toast.error('Select one branch first.');
      return;
    }
    await generatePayrollMutation.mutateAsync({ period: selectedPeriod });
    refreshAll();
  };

  const handleAdvanceSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);

    const payload = {
      staffProfileId: String(fd.get('staffProfileId') || ''),
      amount: Number(fd.get('amount') || 0),
      reason: String(fd.get('reason') || '').trim(),
    };

    if (!payload.staffProfileId || !payload.amount || !payload.reason) return;
    await requestAdvanceMutation.mutateAsync(payload);
    setShowAdvanceModal(false);
    form.reset();
  };

  const handleDueSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);

    const payload = {
      staffProfileId: String(fd.get('staffProfileId') || ''),
      dueType: String(fd.get('dueType') || 'other') as any,
      description: String(fd.get('description') || '').trim(),
      totalAmount: Number(fd.get('totalAmount') || 0),
    };

    if (!payload.staffProfileId || !payload.totalAmount || !payload.description) return;
    await addDueMutation.mutateAsync(payload);
    setShowDueModal(false);
    form.reset();
  };

  if (isAxiosError(summaryQuery.error) && summaryQuery.error.response?.status === 403)
    return <p role="alert">You need payroll access for this branch. Contact your restaurant administrator.</p>;

  return (
    <>
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.24em] text-gray-400">
              <BadgeDollarSign className="h-3.5 w-3.5 text-indigo-300" />
              Payroll operations
            </div>
            <h1 className="text-3xl font-black tracking-tight text-white">Payroll Management</h1>
            {/* <p className="max-w-3xl text-sm font-medium text-gray-400">
              Branch-safe payroll runs, salary profiles, advances, dues, and payment tracking in one place.
            </p> */}
          </div>

          {canManage && <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => setShowDueModal(true)}
              className="flex items-center rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-black uppercase tracking-wider text-white transition hover:bg-white/10"
            >
              <PlusCircle className="mr-1.5 h-4 w-4 text-purple-400" />
              Record Due
            </button>
            <button
              onClick={() => setShowAdvanceModal(true)}
              className="flex items-center rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-black uppercase tracking-wider text-white transition hover:bg-white/10"
            >
              <ArrowUpRight className="mr-1.5 h-4 w-4 text-amber-400" />
              Advance Request
            </button>
            <button
              onClick={() => setShowProfileModal(true)}
              className="flex items-center rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 px-5 py-3 text-sm font-black uppercase tracking-wider text-white shadow-xl shadow-indigo-500/20 transition hover:from-indigo-400 hover:to-purple-500"
            >
              <Wallet className="mr-2 h-4 w-4" />
              Setup Profile
            </button>
          </div>}
        </div>

        {!branchLocked ? (
          <GlassCard className="border border-amber-400/20 bg-amber-400/10 p-4 text-amber-200">
            Select one branch first. Payroll stays branch-scoped and should not be mixed across branches.
          </GlassCard>
        ) : null}

        <GlassCard className="p-4">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center">
            <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2">
              <Calendar className="h-4 w-4 text-indigo-400" />
              <input
                type="month"
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="bg-transparent text-sm text-white outline-none"
              />
            </div>

            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="Search staff, payroll, advance, due, status..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-11 pr-4 text-white outline-none placeholder:text-gray-500 focus:border-indigo-500/50"
              />
            </div>

            <button
              onClick={refreshAll}
              className="flex items-center rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
            >
              <RefreshCw
                className={`mr-2 h-5 w-5 ${
                  summaryQuery.isFetching ||
                  paymentsQuery.isFetching ||
                  advancesQuery.isFetching ||
                  profilesQuery.isFetching ||
                  duesQuery.isFetching
                    ? 'animate-spin'
                    : ''
                }`}
              />
              Refresh
            </button>
          </div>
        </GlassCard>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Total Payable"
            value={money(summary.totalPayable || 0)}
            icon={Wallet}
            tone="bg-indigo-500/10 text-indigo-300"
          />
          <MetricCard
            label="Gross"
            value={money(summary.totalGross || 0)}
            icon={CircleDollarSign}
            tone="bg-emerald-500/10 text-emerald-300"
          />
          <MetricCard
            label="Deductions"
            value={money(summary.totalDeductions || 0)}
            icon={BadgeDollarSign}
            tone="bg-rose-500/10 text-rose-300"
          />
          <MetricCard
            label="Pending"
            value={summary.pendingCount || 0}
            icon={Clock3}
            tone="bg-amber-500/10 text-amber-300"
          />
        </div>

        <div className="flex gap-6 overflow-x-auto border-b border-white/5">
          <TabButton active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} label="Overview" />
          <TabButton active={activeTab === 'payments'} onClick={() => setActiveTab('payments')} label="Payments" />
          <TabButton active={activeTab === 'advances'} onClick={() => setActiveTab('advances')} label="Advances" />
          <TabButton active={activeTab === 'profiles'} onClick={() => setActiveTab('profiles')} label="Salary Profiles" />
          <TabButton active={activeTab === 'dues'} onClick={() => setActiveTab('dues')} label="Dues" />
          {canManage && <TabButton active={activeTab === 'operations'} onClick={() => setActiveTab('operations')} label="Operations" />}
        </div>

        {activeTab === 'overview' ? (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <GlassCard className="p-6">
              <SectionHeader
                icon={Calculator}
                title="Payroll Summary"
                subtitle={`Current period: ${selectedPeriod}`}
              />

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-gray-500">Total Payable</div>
                  <div className="mt-2 text-2xl font-black text-white">{money(summary.totalPayable || 0)}</div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-gray-500">Gross</div>
                  <div className="mt-2 text-2xl font-black text-emerald-300">{money(summary.totalGross || 0)}</div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-gray-500">Deductions</div>
                  <div className="mt-2 text-2xl font-black text-rose-300">{money(summary.totalDeductions || 0)}</div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-gray-500">Branch</div>
                  <div className="mt-2 text-sm font-black text-white">{selectedBranchNote}</div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-gray-500">Paid Count</div>
                  <div className="mt-2 text-2xl font-black text-emerald-300">{summary.paidCount || 0}</div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-gray-500">Pending Count</div>
                  <div className="mt-2 text-2xl font-black text-amber-300">{summary.pendingCount || 0}</div>
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-indigo-500/20 bg-indigo-500/10 p-4">
                <div className="mb-2 flex items-center gap-2 text-xs font-black uppercase tracking-[0.24em] text-indigo-300">
                  <ShieldCheck className="h-4 w-4" />
                  Payroll rules
                </div>
                <p className="text-sm leading-relaxed text-gray-300">
                  Payroll is calculated from attendance, shift timing, late minutes, overtime, advances, dues, and deductions.
                  Each run is saved as a snapshot for audit and payment tracking.
                </p>
              </div>
            </GlassCard>

            {canManage && <GlassCard className="p-6">
              <SectionHeader
                icon={ReceiptText}
                title="Fast Actions"
                subtitle="Common payroll workflows"
              />

              <div className="grid gap-4">
                <button
                  onClick={() => setShowProfileModal(true)}
                  className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4 text-left transition hover:bg-white/[0.07]"
                >
                  <div>
                    <div className="font-black text-white">Create Salary Profile</div>
                    <div className="mt-1 text-xs text-gray-400">Base amount, salary type, bank details</div>
                  </div>
                  <Wallet className="h-5 w-5 text-indigo-300" />
                </button>

                <button
                  onClick={() => setShowAdvanceModal(true)}
                  className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4 text-left transition hover:bg-white/[0.07]"
                >
                  <div>
                    <div className="font-black text-white">Request Advance</div>
                    <div className="mt-1 text-xs text-gray-400">Add a staff advance request</div>
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-amber-300" />
                </button>

                <button
                  onClick={() => setShowDueModal(true)}
                  className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4 text-left transition hover:bg-white/[0.07]"
                >
                  <div>
                    <div className="font-black text-white">Record Due / Adjustment</div>
                    <div className="mt-1 text-xs text-gray-400">Bonus, deduction, penalty, other</div>
                  </div>
                  <PlusCircle className="h-5 w-5 text-purple-300" />
                </button>

                <button
                  onClick={handleRunPayroll}
                  disabled={generatePayrollMutation.isPending || !branchLocked}
                  className="flex w-full items-center justify-between rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-4 text-left transition hover:bg-indigo-500/15 disabled:opacity-50"
                >
                  <div>
                    <div className="font-black text-white">Generate Payroll</div>
                    <div className="mt-1 text-xs text-gray-400">Runs payroll for the selected period</div>
                  </div>
                  {generatePayrollMutation.isPending ? (
                    <Loader2 className="h-5 w-5 animate-spin text-indigo-300" />
                  ) : (
                    <Calculator className="h-5 w-5 text-indigo-300" />
                  )}
                </button>
              </div>
            </GlassCard>}
          </div>
        ) : null}

        {activeTab === 'payments' ? (
          <GlassCard className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/5 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-white">Payroll Payments</h2>
                <p className="mt-1 text-xs text-gray-400">Salary runs and payout status</p>
              </div>
              {paymentsQuery.isFetching ? <Loader2 className="h-5 w-5 animate-spin text-indigo-400" /> : null}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5">
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Staff</th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Period</th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Salary</th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Gross</th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Deductions</th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Net</th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Status</th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {paymentsQuery.isLoading ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center">
                        <Loader2 className="mx-auto h-6 w-6 animate-spin text-indigo-500" />
                      </td>
                    </tr>
                  ) : filteredPayments.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12">
                        <EmptyState title="No payroll payments found." subtitle="Run payroll or change the search period." />
                      </td>
                    </tr>
                  ) : (
                    filteredPayments.map((p: any) => (
                      <tr
                        key={p._id}
                        onClick={() => setSelectedStaffDetail(p?.staffProfileId || null)}
                        className="cursor-pointer border-b border-white/5 transition hover:bg-white/[0.02]"
                      >
                        <td className="px-6 py-4">
                          <div className="font-semibold text-white">{safeText(p?.staffProfileId?.name || p?.userId?.name)}</div>
                          <div className="text-sm text-yellow-400 font-medium">{safeText(p?.userId.role)}</div>
                          <div className="text-xs text-gray-400">{safeText(p?.staffProfileId?.employeeCode)}</div>
                        </td>
                        <td className="px-6 py-4 font-mono text-sm text-gray-300">{p.period}</td>
                        <td className="px-6 py-4 font-mono text-sm text-gray-300">{money(p.baseAmount || 0)}</td>
                        <td className="px-6 py-4 font-mono text-sm text-gray-300">{money(p.grossPay || 0)}</td>
                        <td className="px-6 py-4 font-mono text-sm text-gray-300">{money(p.totalDeductions || 0)}</td>
                        <td className="px-6 py-4 font-mono text-sm font-bold text-indigo-300">{money(p.netPayable || 0)}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex rounded-lg border px-2.5 py-1 text-xs font-black uppercase tracking-wider ${badgeClass(p.status)}`}>
                            {safeText(p.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {canManage && p.status !== 'paid' ? (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                markPaidMutation.mutate({
                                  id: p._id,
                                  referenceNumber: `PAY-${Date.now()}`,
                                });
                              }}
                              className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-xs font-black uppercase tracking-wider text-emerald-300"
                            >
                              Mark Paid
                            </button>
                          ) : p.status === 'paid' ? (
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
                              <CheckCircle2 className="h-4 w-4" />
                              Paid
                            </div>
                          ) : null}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </GlassCard>
        ) : null}

        {activeTab === 'advances' ? (
          <GlassCard className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/5 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-white">Advance Requests</h2>
                <p className="mt-1 text-xs text-gray-400">Pending, approved, rejected, and settled requests</p>
              </div>
              {reviewAdvanceMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin text-indigo-400" /> : null}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5">
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Staff</th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Reason</th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Requested</th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Approved</th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Installment</th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Status</th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAdvances.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12">
                        <EmptyState title="No advance requests found." subtitle="Create the first request from the action button." />
                      </td>
                    </tr>
                  ) : (
                    filteredAdvances.map((a: any) => (
                      <tr key={a._id} className="border-b border-white/5 transition hover:bg-white/[0.02]">
                        <td className="px-6 py-4">
                          <div className="font-semibold text-white">{safeText(a?.staffProfileId?.name || a?.userId?.name)}</div>
                          <div className="text-xs text-gray-400">{safeText(a?.staffProfileId?.employeeCode)}</div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-300">{safeText(a.reason)}</td>
                        <td className="px-6 py-4 font-mono text-sm text-gray-300">{money(a.amountRequested || 0)}</td>
                        <td className="px-6 py-4 font-mono text-sm text-gray-300">{money(a.amountApproved || 0)}</td>
                        <td className="px-6 py-4 font-mono text-sm text-gray-300">
                          {money(a.monthlyDeductionInstallment || 0)}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex rounded-lg border px-2.5 py-1 text-xs font-black uppercase tracking-wider ${badgeClass(a.status)}`}>
                            {safeText(a.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {canManage && a.status === 'pending' ? (
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() =>
                                  reviewAdvanceMutation.mutate({
                                    id: a._id,
                                    input: {
                                      status: 'approved',
                                      amountApproved: Number(a.amountRequested || 0),
                                      monthlyDeduction: Math.max(1, roundMoney((a.amountRequested || 0) / 3)),
                                    },
                                  })
                                }
                                className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-xs font-black uppercase tracking-wider text-emerald-300"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() =>
                                  reviewAdvanceMutation.mutate({
                                    id: a._id,
                                    input: {
                                      status: 'rejected',
                                      rejectionReason: 'Rejected from payroll panel',
                                    },
                                  })
                                }
                                className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-xs font-black uppercase tracking-wider text-rose-300"
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-gray-500">—</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </GlassCard>
        ) : null}

        {activeTab === 'profiles' ? (
          <GlassCard className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/5 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-white">Salary Profiles</h2>
                <p className="mt-1 text-xs text-gray-400">Base salary, payment method, and bank details</p>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <UserRound className="h-4 w-4" />
                {filteredProfiles.length} profiles
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5">
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Staff</th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Type</th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Base Amount</th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Hours/Day</th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Method</th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Bank / IBAN</th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProfiles.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12">
                        <EmptyState title="No salary profiles found." subtitle="Create a profile from the action button." />
                      </td>
                    </tr>
                  ) : (
                    filteredProfiles.map((p: any) => (
                      <tr
                        key={p._id}
                        onClick={() => setSelectedStaffDetail(p?.staffProfileId || null)}
                        className="cursor-pointer border-b border-white/5 transition hover:bg-white/[0.02]"
                      >
                        <td className="px-6 py-4">
                          <div className="font-semibold text-white">{safeText(p?.staffProfileId?.name || p?.userId?.name)}</div>
                          <div className="text-sm  text-yellow-400">{safeText(p?.userId?.role)}</div>
                          <div className="text-xs text-gray-400">{safeText(p?.staffProfileId?.employeeCode)}</div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-300">{safeText(p.salaryType)}</td>
                        <td className="px-6 py-4 font-mono text-sm text-gray-300">{money(p.baseAmount || 0)}</td>
                        <td className="px-6 py-4 font-mono text-sm text-gray-300">{p.standardHoursPerDay ?? '—'}</td>
                        <td className="px-6 py-4 text-sm text-gray-300">{safeText(p.paymentMethod)}</td>
                        <td className="px-6 py-4 text-sm text-gray-400">
                          <div>{safeText(p.bankName, '—')}</div>
                          <div className="text-xs text-gray-500">{safeText(p.iban, '')}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex rounded-lg border px-2.5 py-1 text-xs font-black uppercase tracking-wider ${badgeClass(p.isActive ? 'approved' : 'rejected')}`}>
                            {p.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </GlassCard>
        ) : null}

        {activeTab === 'dues' ? (
          <GlassCard className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/5 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-white">Staff Dues</h2>
                <p className="mt-1 text-xs text-gray-400">Loans, damage, food, uniform, and other deductions</p>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <HandCoins className="h-4 w-4" />
                {filteredDues.length} dues
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5">
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Staff</th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Type</th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Description</th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Total</th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Paid</th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Status</th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDues.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12">
                        <EmptyState title="No dues found." subtitle="Create dues or change the search term." />
                      </td>
                    </tr>
                  ) : (
                    filteredDues.map((d: any) => (
                      <tr key={d._id} className="border-b border-white/5 transition hover:bg-white/[0.02]">
                        <td className="px-6 py-4">
                          <div className="font-semibold text-white">{safeText(d?.staffProfileId?.name || d?.userId?.name)}</div>
                          <div className="text-xs text-gray-400">{safeText(d?.staffProfileId?.employeeCode)}</div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-300">{safeText(d.dueType)}</td>
                        <td className="px-6 py-4 text-sm text-gray-300">{safeText(d.description)}</td>
                        <td className="px-6 py-4 font-mono text-sm text-gray-300">{money(d.totalAmount || 0)}</td>
                        <td className="px-6 py-4 font-mono text-sm text-gray-300">{money(d.amountPaid || 0)}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex rounded-lg border px-2.5 py-1 text-xs font-black uppercase tracking-wider ${badgeClass(d.status)}`}>
                            {safeText(d.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-400">{formatDate(d.createdAt)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </GlassCard>
        ) : null}

        {canManage && activeTab === 'operations' ? (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <GlassCard className="p-6">
              <SectionHeader icon={UserRound} title="Staff Ledger" subtitle="Staff list with salary snapshot where available" />
              <div className="max-h-[460px] space-y-3 overflow-auto pr-1">
                {staffLoading ? (
                  <div className="py-10 text-center">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-indigo-500" />
                  </div>
                ) : filteredStaff.length === 0 ? (
                  <div className="py-10 text-center text-gray-500">No staff found.</div>
                ) : (
                  filteredStaff.map((s: any) => (
                    <button
                      key={s._id}
                      onClick={() => setSelectedStaffDetail(s)}
                      className="flex w-full items-start justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-left transition hover:bg-white/[0.07]"
                    >
                      <div>
                        <div className="font-bold text-white">{s.name || s.userId?.name || 'Unknown'}</div>
                        <div className="mt-1 text-xs text-gray-400">
                          {s.employeeCode || '—'} • {s.role || s.userId?.role || 'staff'}
                        </div>
                        <div className="mt-1 text-xs text-gray-500">
                          Branch: {safeText(s.branchId?.name || s.branch?.name || selectedBranchNote)}
                        </div>
                      </div>
                      <div className="text-right text-xs text-gray-400">
                        <div>{safeText(s.status || 'active')}</div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <SectionHeader icon={ShieldCheck} title="Payroll Health" subtitle="Operational state and safety notes" />
              <div className="space-y-3 text-sm text-gray-300">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" />
                    Automatic
                  </div>
                  <p className="mt-2 text-gray-300">
                    Payroll uses attendance, shift timing, late minutes, overtime, advances, and dues.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                    <TriangleAlert className="h-4 w-4" />
                    Branch scoped
                  </div>
                  <p className="mt-2 text-gray-300">
                    Queries stay tied to the selected branch so records do not mix across branches.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-300">
                    <ReceiptText className="h-4 w-4" />
                    Audit ready
                  </div>
                  <p className="mt-2 text-gray-300">
                    Each payment can be marked paid with a reference number and tracked by period.
                  </p>
                </div>
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <SectionHeader icon={Calculator} title="Generate Payroll" subtitle="Run payroll for the selected period" />
              <div className="space-y-4">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <label className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-gray-500">
                    Selected Period
                  </label>
                  <input
                    type="month"
                    value={selectedPeriod}
                    onChange={(e) => setSelectedPeriod(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#111827] px-4 py-3 text-white outline-none"
                  />
                </div>

                <button
                  onClick={handleRunPayroll}
                  disabled={generatePayrollMutation.isPending || !branchLocked}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 py-4 text-sm font-black uppercase tracking-widest text-white transition hover:from-indigo-400 hover:to-purple-500 disabled:opacity-50"
                >
                  {generatePayrollMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                  Generate Ledger
                </button>
              </div>
            </GlassCard>
          </div>
        ) : null}

        {selectedStaffDetail ? (
          <PayrollStaffDetailCard
            staff={selectedStaffDetail}
            salaryProfile={
              selectedPayrollProfile ||
              profiles.find(
                (p: any) => String(p?.staffProfileId?._id || p?.staffProfileId) === String(selectedStaffDetail._id),
              ) ||
              null
            }
            payment={selectedStaffPayrollPayment}
            advances={advances.filter(
              (a: any) => String(a?.staffProfileId?._id || a?.staffProfileId) === String(selectedStaffDetail._id),
            )}
            dues={dues.filter(
              (d: any) => String(d?.staffProfileId?._id || d?.staffProfileId) === String(selectedStaffDetail._id),
            )}
            loading={false}
            onClose={() => setSelectedStaffDetail(null)}
          />
        ) : null}

        {canManage && showProfileModal ? (
          <PayrollSetupProfileModal
            open={showProfileModal}
            onClose={() => setShowProfileModal(false)}
            staffMembers={staffMembers}
            salaryProfiles={profiles}
          />
        ) : null}

        {canManage && showAdvanceModal ? (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowAdvanceModal(false)} />
            <GlassCard className="relative w-full max-w-md animate-in zoom-in-95 border border-white/10 p-8 shadow-2xl duration-200">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-black text-white">Request Salary Advance</h2>
                  <p className="mt-1 text-sm text-gray-400">Post an advance request into payroll</p>
                </div>
                <button onClick={() => setShowAdvanceModal(false)} className="p-2 text-gray-500 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleAdvanceSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Select Staff</label>
                  <select
                    name="staffProfileId"
                    required
                    className="w-full rounded-xl border border-white/10 bg-[#111827] px-4 py-3 text-white outline-none"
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
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Advance Amount</label>
                  <input
                    name="amount"
                    type="number"
                    min="0"
                    step="1"
                    required
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                    placeholder="e.g. 5000"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Reason</label>
                  <textarea
                    name="reason"
                    rows={4}
                    required
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                    placeholder="Enter reason for advance..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={requestAdvanceMutation.isPending}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 py-3.5 text-sm font-black uppercase tracking-widest text-white disabled:opacity-50"
                >
                  {requestAdvanceMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Submit Request
                </button>
              </form>
            </GlassCard>
          </div>
        ) : null}

        {canManage && showDueModal ? (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowDueModal(false)} />
            <GlassCard className="relative w-full max-w-md animate-in zoom-in-95 border border-white/10 p-8 shadow-2xl duration-200">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-black text-white">Record Staff Due</h2>
                  <p className="mt-1 text-sm text-gray-400">Loans, damage, food, uniform, or adjustment</p>
                </div>
                <button onClick={() => setShowDueModal(false)} className="p-2 text-gray-500 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleDueSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Select Staff</label>
                  <select
                    name="staffProfileId"
                    required
                    className="w-full rounded-xl border border-white/10 bg-[#111827] px-4 py-3 text-white outline-none"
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
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Due Type</label>
                  <select
                    name="dueType"
                    className="w-full rounded-xl border border-white/10 bg-[#111827] px-4 py-3 text-white outline-none"
                  >
                    <option value="other">Other</option>
                    <option value="loan">Loan</option>
                    <option value="uniform">Uniform</option>
                    <option value="food">Food</option>
                    <option value="damage">Damage</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Description</label>
                  <textarea
                    name="description"
                    rows={4}
                    required
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                    placeholder="Describe the due..."
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Total Amount</label>
                  <input
                    name="totalAmount"
                    type="number"
                    min="0"
                    step="1"
                    required
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                    placeholder="e.g. 1500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={addDueMutation.isPending}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 py-3.5 text-sm font-black uppercase tracking-widest text-white disabled:opacity-50"
                >
                  {addDueMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Save Due
                </button>
              </form>
            </GlassCard>
          </div>
        ) : null}
      </div>
    </>
  );
}