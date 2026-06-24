import React from 'react';
import { GlassCard } from '../ui/Cards';
import {
  UserRound,
  Wallet,
  BadgeDollarSign,
  Phone,
  Mail,
  MapPin,
  ShieldCheck,
  Clock3,
  FileText,
  CircleCheckBig,
  CircleX,
  Landmark,
  ReceiptText,
  ClipboardList,
  CalendarDays,
  Banknote,
} from 'lucide-react';

type AnyObj = Record<string, any>;

function money(value: any) {
  const n = Number(value ?? 0);
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(n) ? Math.round(n) : 0);
}

function text(value: any, fallback = '—') {
  if (value === null || value === undefined || value === '') return fallback;
  if (typeof value === 'string') return value;
  if (typeof value === 'number') return String(value);
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return value?.name || value?.employeeCode || value?.email || value?.label || fallback;
}

function formatDate(value?: string | Date) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-PK', {
    dateStyle: 'medium',
  }).format(d);
}

function formatDateTime(value?: string | Date) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-PK', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d);
}

function badgeClass(status?: string) {
  const s = String(status || '').toLowerCase();
  if (s === 'paid' || s === 'approved' || s === 'active' || s === 'present') {
    return 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300';
  }
  if (s === 'pending' || s === 'processing' || s === 'on_leave') {
    return 'border-amber-500/20 bg-amber-500/10 text-amber-300';
  }
  if (s === 'rejected' || s === 'failed' || s === 'cancelled' || s === 'terminated' || s === 'suspended') {
    return 'border-rose-500/20 bg-rose-500/10 text-rose-300';
  }
  return 'border-white/10 bg-white/5 text-gray-300';
}

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-gray-500">
        {label}
      </div>
      <div className="mt-1 text-sm font-semibold text-white break-words">{value}</div>
    </div>
  );
}

function SectionTitle({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: React.ComponentType<any>;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3 mb-4">
      <div>
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.22em] text-gray-400">
          <Icon className="w-4 h-4" />
          {title}
        </div>
        {subtitle ? <p className="text-sm text-gray-400 mt-1">{subtitle}</p> : null}
      </div>
    </div>
  );
}

function MiniStat({
  label,
  value,
  tone = 'text-white',
}: {
  label: string;
  value: React.ReactNode;
  tone?: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-gray-500">{label}</div>
      <div className={`mt-2 text-lg font-black ${tone}`}>{value}</div>
    </div>
  );
}

function safeArray(value: any): any[] {
  return Array.isArray(value) ? value : [];
}

export function PayrollStaffDetailCard({
  staff,
  salaryProfile,
  payment,
  advances = [],
  dues = [],
  loading = false,
  onClose,
}: {
  staff?: AnyObj | null;
  salaryProfile?: AnyObj | null;
  payment?: AnyObj | null;
  advances?: AnyObj[];
  dues?: AnyObj[];
  loading?: boolean;
  onClose?: () => void;
}) {
  if (!staff) return null;


const user =
 payment?.userId ||
 staff?.userId ||
 payment?.staffProfileId?.userId ||
 {};
  const profile = salaryProfile || payment?.salaryProfile || null;
  const latestPayment = payment || null;

//   const documents = safeArray(staff?.documents);
const documents =
  safeArray(staff?.documents) ||
  safeArray(staff?.staffProfile?.documents) ||
  safeArray(user?.documents);
  const cnicDoc = documents.find((d: AnyObj) => String(d?.type || '').toLowerCase() === 'cnic');
  const verifiedDocs = documents.filter((d: AnyObj) => d?.isVerified).length;

  const effectiveSalary =
    Number(profile?.baseAmount ?? staff?.salary ?? latestPayment?.baseAmount ?? 0);

  const staffAdvances = safeArray(advances);
  const staffDues = safeArray(dues);

  const calc = latestPayment?.calculationSnapshot?.calc || {};
  const summary = latestPayment?.calculationSnapshot?.summary || {};

  const currentShift = staff?.currentShift?.shift || null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />

      <GlassCard className="relative w-full max-w-6xl max-h-[92vh] overflow-y-auto p-6 md:p-8 border border-white/10 shadow-2xl">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-black text-white">
              Staff Payroll Detail
            </h2>
            <p className="text-sm text-gray-400 mt-1">
              Salary profile, deductions, advances, dues, documents, and branch-scoped payroll snapshot.
            </p>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 text-white text-sm font-bold hover:bg-white/10 transition"
          >
            Close
          </button>
        </div>

        {loading ? (
          <div className="py-20 text-center text-gray-400">
            Loading payroll details...
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-1 space-y-4">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-indigo-500/10">
                    <UserRound className="w-6 h-6 text-indigo-300" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-lg font-black text-white truncate">
                      {text( user?.name || staff?.name || payment?.staffProfileId?.name )}
                    </div>
                     <div className="text-sm text-yellow-400 truncate font-medium ">
                      {text(staff?.role || user?.role|| payment?.staffProfileId?.role)}
                    </div>
                    <div className="text-xs text-gray-400 truncate">
                      {text(staff?.employeeCode || user?.staffProfileId || staff?._id)}
                    </div>
                   
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-3">
                  <InfoRow label="Role" value={
                    text( user?.role || staff?.role || payment?.staffProfileId?.role )
                    } />
                  <InfoRow label="Status" value={text(staff?.status || user?.status)} />
                  <InfoRow label="Employment Type" value={text(staff?.employmentType)} />
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <SectionTitle icon={Phone} title="Contact" subtitle="Primary staff identity" />

                <div className="space-y-4">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-gray-500 mb-1">
                      Phone
                    </div>
                    <div className="text-sm text-white">{text(user?.phone || staff?.phone)}</div>
                  </div>

                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-gray-500 mb-1">
                      Email
                    </div>
                    <div className="text-sm text-white">{text(user?.email || staff?.email)}</div>
                  </div>

                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <SectionTitle icon={Clock3} title="Shift Snapshot" subtitle="Current assigned shift" />

                <div className="grid grid-cols-1 gap-3">
                  <InfoRow label="Shift Name" value={text(currentShift?.name)} />
                  <InfoRow label="Start Time" value={text(currentShift?.startTime)} />
                  <InfoRow label="End Time" value={text(currentShift?.endTime)} />
                  <InfoRow label="Shift Type" value={text(currentShift?.shiftType)} />
                  <InfoRow label="Break Minutes" value={text(currentShift?.breakMinutes)} />
                </div>
              </div>
              <div>

<h3 className="text-xs uppercase text-gray-400 mb-3">
Advance History
</h3>


{
advances?.map((a:any)=>(

<div
key={a._id}
className="rounded-xl bg-white/5 p-3 mb-2"
>

<div className="text-white font-bold">
{money(a.amountRequested)}
</div>

<div className="text-gray-400 text-sm">
{a.reason}
</div>


</div>

))

}

</div>
            </div>

            <div className="xl:col-span-2 space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <MiniStat label="Salary" value={money(effectiveSalary)} tone="text-emerald-300" />
                <MiniStat label="Advances" value={staffAdvances.length} tone="text-amber-300" />
                <MiniStat label="Dues" value={staffDues.length} tone="text-rose-300" />
                <MiniStat label="Verified Docs" value={verifiedDocs} tone="text-indigo-300" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InfoRow label="Salary Type" value={text(profile?.salaryType || latestPayment?.salaryType)} />
                <InfoRow label="Payment Method" value={text(profile?.paymentMethod || latestPayment?.paymentMethod)} />
                <InfoRow label="Standard Hours / Day" value={text(profile?.standardHoursPerDay || latestPayment?.standardHoursPerDay)} />
                <InfoRow label="Joining Date" value={formatDate(staff?.joiningDate)} />
                {/* <InfoRow label="CNIC" value={text(staff?.cnic)} /> */}
                {/* <InfoRow label="Date of Birth" value={formatDate(staff?.dateOfBirth)} /> */}
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <SectionTitle
                  icon={Wallet}
                  title="Salary Profile"
                  subtitle="This is the source of truth for payroll setup"
                />

                {profile ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InfoRow label="Base Amount" value={money(profile?.baseAmount)} />
                    <InfoRow label="Bank Name" value={text(profile?.bankName)} />
                    <InfoRow label="Account Title" value={text(profile?.accountTitle)} />
                    <InfoRow label="Account Number" value={text(profile?.accountNumber)} />
                    <InfoRow label="IBAN" value={text(profile?.iban)} />
                    <InfoRow label="Profile Status" value={profile?.isActive ? 'Active' : 'Inactive'} />
                  </div>
                ) : (
                  <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4 text-amber-200 text-sm">
                    No payroll profile found for this staff yet. The staff profile may contain salary data, but payroll setup has not been saved separately.
                  </div>
                )}
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <SectionTitle
                  icon={ReceiptText}
                  title="Latest Payroll Snapshot"
                  subtitle="All deduction fields should be visible here"
                />

                {latestPayment ? (
                  <div className="space-y-5">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <MiniStat label="Period" value={text(latestPayment?.period)} />
                      <MiniStat label="Gross Pay" value={money(latestPayment?.grossPay)} />
                      <MiniStat label="Net Payable" value={money(latestPayment?.netPayable)} tone="text-emerald-300" />
                      <MiniStat label="Paid Status" value={text(latestPayment?.status)} />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <InfoRow label="Days Present" value={text(latestPayment?.daysPresent)} />
                      <InfoRow label="Days Absent" value={text(latestPayment?.daysAbsent)} />
                      <InfoRow label="Days Late" value={text(latestPayment?.daysLate)} />
                      <InfoRow label="Half Days" value={text(latestPayment?.daysHalfDay)} />
                      <InfoRow label="Paid Leave" value={text(latestPayment?.paidLeaveDays)} />
                      <InfoRow label="Unpaid Leave" value={text(latestPayment?.unpaidLeaveDays)} />
                      <InfoRow label="Holiday Days" value={text(latestPayment?.holidayDays)} />
                      <InfoRow label="Sick Days" value={text(latestPayment?.sickDays)} />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* <InfoRow label="Advance Deduction" value={money(latestPayment?.advanceDeduction)} /> */}
                      {/* <InfoRow label="Other Dues Deduction" value={money(latestPayment?.otherDuesDeduction)} /> */}
                      {/* <InfoRow label="Late Penalty" value={money(latestPayment?.latePenalty)} /> */}
                      <InfoRow label="Half Day Deduction" value={money(latestPayment?.halfDayDeduction)} />
                      <InfoRow label="Absent Deduction" value={money(latestPayment?.absentDeduction)} />
                      {/* <InfoRow label="Overtime Bonus" value={money(latestPayment?.overtimeBonus)} /> */}
                      <InfoRow label="Total Deductions" value={money(latestPayment?.totalDeductions)} />
                      {/* <InfoRow label="Base Amount" value={money(latestPayment?.baseAmount)} /> */}
                      {/* <InfoRow label="Calculated Base" value={money(latestPayment?.calculatedBase)} /> */}
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                      <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.22em] text-gray-400 mb-3">
                        <ClipboardList className="w-4 h-4" />
                        Minute / Rate Detail
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <InfoRow label="Late Minutes" value={text(latestPayment?.totalLateMinutes)} />
                        <InfoRow label="Overtime Minutes" value={text(latestPayment?.totalOvertimeMinutes)} />
                        <InfoRow label="Net Working Minutes" value={text(latestPayment?.totalNetWorkingMinutes)} />
                        <InfoRow label="Daily Rate" value={money(latestPayment?.dailyRate)} />
                        <InfoRow label="Hourly Rate" value={money(latestPayment?.hourlyRate)} />
                        <InfoRow label="Reference No." value={text(latestPayment?.referenceNumber)} />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <InfoRow label="Payment Date" value={formatDateTime(latestPayment?.paymentDate)} />
                      <InfoRow label="Created At" value={formatDateTime(latestPayment?.createdAt)} />
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                      <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.22em] text-gray-400 mb-3">
                        <BadgeDollarSign className="w-4 h-4" />
                        Calculation Snapshot
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <InfoRow label="Advance Deduction" value={money(summary?.advanceDeduction ?? latestPayment?.advanceDeduction)} />
                        <InfoRow label="Late Penalty" value={money(summary?.latePenalty ?? latestPayment?.latePenalty)} />
                        <InfoRow label="Other Dues" value={money(summary?.otherDuesDeduction ?? latestPayment?.otherDuesDeduction)} />
                      <InfoRow label="Total Deductions" value={money(latestPayment?.totalDeductions)} />

                        <InfoRow label="Overtime Bonus" value={money(summary?.overtimeBonus ?? latestPayment?.overtimeBonus)} />
                        <InfoRow label="Daily Rate" value={money(calc?.dailyRate ?? latestPayment?.dailyRate)} />
                        <InfoRow label="Hourly Rate" value={money(calc?.hourlyRate ?? latestPayment?.hourlyRate)} />
                        <InfoRow label="Gross Pay" value={money(summary?.grossPay ?? latestPayment?.grossPay)} />
                        <InfoRow label="Net Payable" value={money(summary?.netPayable ?? latestPayment?.netPayable)} />


                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4 text-amber-200 text-sm">
                    No payroll record found for the selected period. Salary profile exists, but payroll has not been generated yet.
                  </div>
                )}
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <SectionTitle
                  icon={Banknote}
                  title="Advance Requests"
                  subtitle="Pending and approved requests linked to this staff"
                />

                {staffAdvances.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {staffAdvances.map((item: AnyObj) => (
                      <div key={item._id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div className="font-bold text-white">{money(item?.amountRequested)}</div>
                          <span className={`px-2.5 py-1 rounded-lg text-[11px] font-black uppercase tracking-[0.18em] border ${badgeClass(item?.status)}`}>
                            {text(item?.status)}
                          </span>
                        </div>
                        <div className="text-sm text-gray-300 mt-2">{text(item?.reason)}</div>
                        <div className="mt-3 grid grid-cols-2 gap-3 text-xs text-gray-400">
                          <div>Approved: {money(item?.amountApproved)}</div>
                          <div>Settled: {money(item?.amountSettled)}</div>
                          <div>Installment: {money(item?.monthlyDeductionInstallment)}</div>
                          <div>Created: {formatDateTime(item?.createdAt)}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-sm text-gray-400">No advance requests found.</div>
                )}
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <SectionTitle
                  icon={Landmark}
                  title="Staff Dues"
                  subtitle="Loans, damage, food, uniform, and other deductions"
                />

                {staffDues.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {staffDues.map((item: AnyObj) => (
                      <div key={item._id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div className="font-bold text-white">{text(item?.dueType)}</div>
                          <span className={`px-2.5 py-1 rounded-lg text-[11px] font-black uppercase tracking-[0.18em] border ${badgeClass(item?.status)}`}>
                            {text(item?.status)}
                          </span>
                        </div>
                        <div className="text-sm text-gray-300 mt-2">{text(item?.description)}</div>
                        <div className="mt-3 grid grid-cols-2 gap-3 text-xs text-gray-400">
                          <div>Total: {money(item?.totalAmount)}</div>
                          <div>Paid: {money(item?.amountPaid)}</div>
                          <div>Remaining: {money(Number(item?.totalAmount || 0) - Number(item?.amountPaid || 0))}</div>
                          <div>Created: {formatDateTime(item?.createdAt)}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-sm text-gray-400">No dues found.</div>
                )}
              </div>

              {/* <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <SectionTitle
                  icon={ShieldCheck}
                  title="Documents and Verification"
                  subtitle="Verification state comes from staff profile page"
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <InfoRow label="Total Documents" value={documents.length} />
                  <InfoRow label="Verified Documents" value={verifiedDocs} />
                  <InfoRow label="CNIC Verified" value={cnicDoc?.isVerified ? 'Yes' : 'No'} />
                </div>

                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {documents.length > 0 ? (
                    documents.map((doc: AnyObj) => (
                      <div
                        key={doc?._id || `${doc?.type}-${doc?.label}`}
                        className="rounded-2xl border border-white/10 bg-white/5 p-4"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-indigo-300" />
                            <div className="font-bold text-white capitalize">{text(doc?.type)}</div>
                          </div>
                          <span className={`px-2.5 py-1 rounded-lg text-[11px] font-black uppercase tracking-[0.18em] border ${badgeClass(doc?.isVerified ? 'approved' : 'pending')}`}>
                            {doc?.isVerified ? 'Verified' : 'Pending'}
                          </span>
                        </div>
                        <div className="mt-3 text-sm text-gray-300">{text(doc?.label)}</div>
                        <div className="mt-2 text-xs text-gray-400">
                          Number: {text(doc?.number)} • Expiry: {formatDate(doc?.expiryDate)}
                        </div>
                        {doc?.notes ? (
                          <div className="mt-2 text-xs text-gray-500">{text(doc?.notes)}</div>
                        ) : null}
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-gray-400">No documents uploaded.</div>
                  )}
                </div>
              </div> */}
            </div>
          </div>
        )}
      </GlassCard>
    </div>
  );
}