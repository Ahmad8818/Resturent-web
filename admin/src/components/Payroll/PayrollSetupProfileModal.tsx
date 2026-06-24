import React, { useEffect, useMemo, useState } from 'react';
import { Loader2, ShieldCheck, UserRound, Wallet, X } from 'lucide-react';
import { GlassCard } from '../ui/Cards';
import {
  CreateSalaryProfileInput,
  PaymentMethod,
  SalaryProfile,
  SalaryType,
} from '../../services/payrollService';
import {
  useCreateSalaryProfile,
  usePayrollSalaryProfile,
  useUpdateSalaryProfile,
} from '../../hooks/payroll/index';

type AnyStaff = Record<string, any>;

type UpdateSalaryProfileInput = CreateSalaryProfileInput & {
  isActive?: boolean;
};

type FormState = {
  salaryType: SalaryType;
  baseAmount: string;
  standardHoursPerDay: string;
  paymentMethod: PaymentMethod;
  bankName: string;
  accountTitle: string;
  accountNumber: string;
  iban: string;
};

type PayrollSetupProfileModalProps = {
  open: boolean;
  onClose: () => void;
  staffMembers: AnyStaff[];
  salaryProfiles?: AnyStaff[];
};

const EMPTY_FORM: FormState = {
  salaryType: 'monthly',
  baseAmount: '',
  standardHoursPerDay: '8',
  paymentMethod: 'cash',
  bankName: '',
  accountTitle: '',
  accountNumber: '',
  iban: '',
};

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

function text(value: any, fallback = '—') {
  if (value === null || value === undefined || value === '') return fallback;
  if (typeof value === 'string') return value;
  if (typeof value === 'number') return String(value);
  return value?.name || value?.employeeCode || value?.email || fallback;
}

function normalizeForm(profile?: SalaryProfile | null): FormState {
  if (!profile) return EMPTY_FORM;

  return {
    salaryType: profile.salaryType,
    baseAmount: String(roundMoney(profile.baseAmount)),
    standardHoursPerDay: String(roundMoney(profile.standardHoursPerDay || 8)),
    paymentMethod: profile.paymentMethod || 'cash',
    bankName: profile.bankName || '',
    accountTitle: profile.accountTitle || '',
    accountNumber: profile.accountNumber || '',
    iban: profile.iban || '',
  };
}

function formSignature(form: FormState) {
  return JSON.stringify({
    salaryType: form.salaryType,
    baseAmount: String(roundMoney(form.baseAmount)),
    standardHoursPerDay: String(roundMoney(form.standardHoursPerDay || 8)),
    paymentMethod: form.paymentMethod,
    bankName: form.bankName.trim(),
    accountTitle: form.accountTitle.trim(),
    accountNumber: form.accountNumber.trim(),
    iban: form.iban.trim(),
  });
}

function toCreatePayload(staffProfileId: string, form: FormState): CreateSalaryProfileInput {
  return {
    staffProfileId,
    salaryType: form.salaryType,
    baseAmount: roundMoney(form.baseAmount),
    standardHoursPerDay: Math.max(1, roundMoney(form.standardHoursPerDay || 8)),
    paymentMethod: form.paymentMethod,
    bankName: form.bankName.trim() || undefined,
    accountTitle: form.accountTitle.trim() || undefined,
    accountNumber: form.accountNumber.trim() || undefined,
    iban: form.iban.trim() || undefined,
  };
}
type UpdatePayloadWithoutId = Omit<UpdateSalaryProfileInput, 'staffProfileId'>;
function toUpdatePayload(form: FormState): UpdatePayloadWithoutId {
  return {
    salaryType: form.salaryType,
    baseAmount: roundMoney(form.baseAmount),
    standardHoursPerDay: Math.max(1, roundMoney(form.standardHoursPerDay || 8)),
    paymentMethod: form.paymentMethod,
    bankName: form.bankName.trim() || undefined,
    accountTitle: form.accountTitle.trim() || undefined,
    accountNumber: form.accountNumber.trim() || undefined,
    iban: form.iban.trim() || undefined,
    isActive: true,
  };
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <div className="text-xs font-bold uppercase tracking-[0.22em] text-gray-400">{label}</div>
      {children}
    </div>
  );
}

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  if (value === null || value === undefined || value === '' || value === '—') return null;

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-gray-500">{label}</div>
      <div className="mt-1 break-words text-sm font-semibold text-white">{value}</div>
    </div>
  );
}

export function PayrollSetupProfileModal({
  open,
  onClose,
  staffMembers,
  salaryProfiles = [],
}: PayrollSetupProfileModalProps) {
  const [profileStaffId, setProfileStaffId] = useState('');
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [initialSnapshot, setInitialSnapshot] = useState<string>('');
  const [hydratedStaffId, setHydratedStaffId] = useState<string>('');

  const selectedStaff = useMemo(
    () => staffMembers.find((s) => String(s?._id) === String(profileStaffId)) || null,
    [staffMembers, profileStaffId],
  );

  const profileFromProp = useMemo(
    () =>
      salaryProfiles.find(
        (p: any) => String(p?.staffProfileId?._id || p?.staffProfileId) === String(profileStaffId),
      ) || null,
    [salaryProfiles, profileStaffId],
  );

  const {
    data: selectedPayrollProfile,
    isFetching: profileLoading,
    refetch: refetchProfile,
  } = usePayrollSalaryProfile(profileStaffId, open && !!profileStaffId);

  const currentProfile = (selectedPayrollProfile || profileFromProp || null) as SalaryProfile | null;

  const createProfileMutation = useCreateSalaryProfile();
  const updateProfileMutation = useUpdateSalaryProfile();

  useEffect(() => {
    if (!open) {
      setProfileStaffId('');
      setForm(EMPTY_FORM);
      setInitialSnapshot('');
      setHydratedStaffId('');
    }
  }, [open]);

  useEffect(() => {
    if (!open || !profileStaffId) return;

    if (currentProfile && hydratedStaffId !== profileStaffId) {
      const next = normalizeForm(currentProfile);
      setForm(next);
      setInitialSnapshot(formSignature(next));
      setHydratedStaffId(profileStaffId);
      return;
    }

    if (!currentProfile && hydratedStaffId !== profileStaffId) {
      const next: FormState = {
        ...EMPTY_FORM,
        baseAmount: String(roundMoney(selectedStaff?.salary || 0)),
      };
      setForm(next);
      setInitialSnapshot(formSignature(next));
      setHydratedStaffId(profileStaffId);
    }
  }, [open, profileStaffId, currentProfile, selectedStaff, hydratedStaffId]);

  const isDirty = useMemo(() => {
    if (!profileStaffId) return false;
    return formSignature(form) !== initialSnapshot;
  }, [form, initialSnapshot, profileStaffId]);

  const hasExistingProfile = !!currentProfile;

  const canSubmit =
    !!profileStaffId &&
    !createProfileMutation.isPending &&
    !updateProfileMutation.isPending &&
    (!hasExistingProfile || isDirty);

  const submitLabel = !hasExistingProfile
    ? 'SAVE COMPENSATION PROFILE'
    : isDirty
      ? 'UPDATE SALARY PROFILE'
      : 'NO CHANGES';

  const handleSelectStaff = async (staffId: string) => {
    setProfileStaffId(staffId);
    setHydratedStaffId('');
    setInitialSnapshot('');

    const nextStaff = staffMembers.find((s) => String(s?._id) === String(staffId)) || null;

    setForm({
      ...EMPTY_FORM,
      baseAmount: String(roundMoney(nextStaff?.salary || 0)),
    });

    if (staffId) await refetchProfile();
  };

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileStaffId) return;

    if (hasExistingProfile && currentProfile) {
      if (!isDirty) return;

      await updateProfileMutation.mutateAsync({
        id: currentProfile._id,
        input: toUpdatePayload(form),
      });
    } else {
      await createProfileMutation.mutateAsync(toCreatePayload(profileStaffId, form));
    }

    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />

      <GlassCard className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto border border-white/10 p-8 shadow-2xl">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-black text-white">Setup Salary Profile</h2>
            <p className="mt-1 text-sm text-gray-400">Connect staff compensation to payroll</p>
          </div>
          <button onClick={onClose} className="p-2 text-gray-500 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Select Staff">
            <select
              value={profileStaffId}
              onChange={(e) => handleSelectStaff(e.target.value)}
              required
              className="w-full rounded-xl border border-white/10 bg-[#111827] px-4 py-3 text-white outline-none"
            >
              <option value="">Choose staff...</option>
              {staffMembers.map((s: AnyStaff) => (
                <option key={s._id} value={s._id}>
                  {s.name || s.userId?.name || 'Unknown'} ({s.userId.role || '—'})
                </option>
              ))}
            </select>
          </Field>

          {profileStaffId ? (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-gray-300">
              <div className="font-bold text-white">{text(selectedStaff?.name || selectedStaff?.userId?.name, 'Selected staff')}</div>
              <div className="mt-1 text-xs text-gray-400">Staff salary: {money(selectedStaff?.salary || 0)}</div>
              <div className="mt-1 text-xs text-gray-400">
                Payroll profile: {profileLoading ? 'Loading...' : currentProfile ? 'Already created' : 'Not created yet'}
              </div>
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Salary Type">
              <select
                value={form.salaryType}
                onChange={(e) => setField('salaryType', e.target.value as SalaryType)}
                required
                className="w-full rounded-xl border border-white/10 bg-[#111827] px-4 py-3 text-white outline-none"
              >
                <option value="monthly">Monthly</option>
                <option value="daily">Daily</option>
                <option value="hourly">Hourly</option>
              </select>
            </Field>

            <Field label="Base Amount">
              <input
                value={form.baseAmount}
                onChange={(e) => setField('baseAmount', e.target.value)}
                type="number"
                min="0"
                step="1"
                required
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                placeholder="e.g. 60000"
              />
            </Field>

            <Field label="Standard Hours / Day">
              <input
                value={form.standardHoursPerDay}
                onChange={(e) => setField('standardHoursPerDay', e.target.value)}
                type="number"
                min="1"
                max="24"
                required
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
              />
            </Field>

            <Field label="Payment Method">
              <select
                value={form.paymentMethod}
                onChange={(e) => setField('paymentMethod', e.target.value as PaymentMethod)}
                className="w-full rounded-xl border border-white/10 bg-[#111827] px-4 py-3 text-white outline-none"
              >
                <option value="cash">Cash</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="cheque">Cheque</option>
              </select>
            </Field>

            <Field label="Bank Name">
              <input
                value={form.bankName}
                onChange={(e) => setField('bankName', e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                placeholder="Optional"
              />
            </Field>

            <Field label="Account Title">
              <input
                value={form.accountTitle}
                onChange={(e) => setField('accountTitle', e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                placeholder="Optional"
              />
            </Field>

            <Field label="Account Number">
              <input
                value={form.accountNumber}
                onChange={(e) => setField('accountNumber', e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                placeholder="Optional"
              />
            </Field>

            <div className="md:col-span-2">
              <Field label="IBAN">
                <input
                  value={form.iban}
                  onChange={(e) => setField('iban', e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                  placeholder="Optional"
                />
              </Field>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <InfoRow label="Profile State" value={hasExistingProfile ? 'Existing profile found' : 'New profile'} />
            <InfoRow label="Live Check" value={isDirty ? 'Unsaved changes' : 'No changes'} />
            <InfoRow label="Quick Salary" value={money(selectedStaff?.salary || 0)} />
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-gray-300">
            <div className="mb-2 flex items-center gap-2 text-xs font-black uppercase tracking-[0.22em] text-indigo-300">
              <ShieldCheck className="h-4 w-4" />
              SaaS payroll note
            </div>
            <p className="text-gray-300">
              This profile is the source of truth for payroll setup. Use round values here so generated payroll stays consistent.
            </p>
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 py-3.5 text-sm font-bold text-white disabled:opacity-50"
          >
            {(createProfileMutation.isPending || updateProfileMutation.isPending) && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}
            {submitLabel}
          </button>
        </form>
      </GlassCard>
    </div>
  );
}