import { apiErrorMessage } from '@/utils/apiErrorMessage';
import React, { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate } from 'react-router-dom';
import {
  User, Mail, Phone, MapPin, Camera, Loader2,
  CheckCircle2, AlertCircle, Lock, Package, LogOut,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { IUser } from '@/context/AuthContext';

// ─── Zod Schema ────────────────────────────────────────────────────────────────
const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string(),
  street: z.string(),
  city: z.string(),
  state: z.string(),
  zipCode: z.string(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

// ─── Skeleton ───────────────────────────────────────────────────────────────
const SkeletonPulse = ({ className }: { className: string }) => (
  <div className={`animate-pulse bg-slate-200 rounded-xl ${className}`} />
);

const ProfileSkeleton: React.FC = () => (
  <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
    <div className="flex items-center gap-4 mb-8">
      <SkeletonPulse className="w-20 h-20 rounded-full" />
      <div className="space-y-2">
        <SkeletonPulse className="w-36 h-5" />
        <SkeletonPulse className="w-24 h-4" />
      </div>
    </div>
    <SkeletonPulse className="w-full h-14" />
    <SkeletonPulse className="w-full h-14" />
    <div className="grid grid-cols-2 gap-4">
      <SkeletonPulse className="h-14" />
      <SkeletonPulse className="h-14" />
    </div>
    <SkeletonPulse className="w-full h-12" />
  </div>
);

// ─── Field Component ──────────────────────────────────────────────────────────
interface InputFieldProps {
  label: string;
  id: string;
  icon: React.ReactNode;
  error?: string;
  disabled?: boolean;
  placeholder?: string;
  type?: string;
  registration: object;
}

const InputField: React.FC<InputFieldProps> = ({
  label, id, icon, error, disabled, placeholder, type = 'text', registration,
}) => (
  <div>
    <label htmlFor={id} className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">
      {label}
    </label>
    <div className={`relative flex items-center rounded-xl border transition-all ${
      error ? 'border-red-400 bg-red-50' : disabled ? 'border-slate-200 bg-slate-50' : 'border-slate-200 bg-white focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-400/20'
    }`}>
      <span className="pl-3.5 text-slate-400 flex-shrink-0">{icon}</span>
      <input
        id={id}
        type={type}
        disabled={disabled}
        placeholder={placeholder}
        className="flex-1 bg-transparent px-3 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none disabled:cursor-not-allowed disabled:text-slate-400"
        {...registration}
      />
      {disabled && <Lock size={14} className="mr-3 text-slate-400 flex-shrink-0" />}
    </div>
    {error && <p className="mt-1.5 text-xs text-red-500 font-medium flex items-center gap-1"><AlertCircle size={12} />{error}</p>}
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────
const AccountPage: React.FC = () => {
  const { user, isLoading: authLoading, updateProfile, updateAvatar, logout } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | undefined>(undefined);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [saveError, setSaveError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      street: user?.address?.street || '',
      city: user?.address?.city || '',
      state: user?.address?.state || '',
      zipCode: user?.address?.zipCode || '',
    },
  });

  const onSubmit = async (data: ProfileFormValues) => {
    setSaveState('saving');
    setSaveError('');
    try {
      await updateProfile({
        name: data.name,
        phone: data.phone,
        address: {
          street: data.street,
          city: data.city,
          state: data.state,
          zipCode: data.zipCode,
        },
      });
      setSaveState('success');
      setTimeout(() => setSaveState('idle'), 3000);
    } catch (err) {
      setSaveError(apiErrorMessage(err, 'Failed to save changes'));
      setSaveState('error');
    }
  };

  const handleAvatarClick = () => fileInputRef.current?.click();

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => setAvatarPreview(reader.result as string);
    reader.readAsDataURL(file);

    setAvatarUploading(true);
    try {
      await updateAvatar(file);
    } catch {
      setAvatarPreview(undefined);
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  // Redirect if not authenticated and not loading
  if (!authLoading && !user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <User size={36} className="text-orange-500" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Sign in to continue</h2>
          <p className="text-slate-500 mb-6">You need to be signed in to view your account.</p>
          <button
            onClick={() => navigate('/login')}
            className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-8 py-3 rounded-2xl transition-colors"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  if (authLoading) return <ProfileSkeleton />;

  const currentUser = user as IUser;
  const displayAvatar = avatarPreview || currentUser.avatar?.url || `https://avatar.vercel.sh/${currentUser.email}`;

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-6">

        {/* ── Page Header */}
        <div className="mb-2">
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">My Account</h1>
          <p className="text-slate-500 mt-1 text-sm">Manage your profile, contact info, and address.</p>
        </div>

        {/* ── Avatar Card ──────────────────────────────────────────────────────── */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row items-center gap-6 shadow-sm">
          {/* Avatar with overlay */}
          <div className="relative group flex-shrink-0">
            <img
              src={displayAvatar}
              alt={currentUser.name}
              className="w-24 h-24 rounded-full object-cover border-4 border-orange-100 shadow-md"
            />
            <button
              onClick={handleAvatarClick}
              disabled={avatarUploading}
              className="absolute inset-0 rounded-full flex flex-col items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              {avatarUploading ? (
                <Loader2 size={22} className="text-white animate-spin" />
              ) : (
                <>
                  <Camera size={22} className="text-white" />
                  <span className="text-white text-[10px] font-bold mt-1 uppercase tracking-wider">Change</span>
                </>
              )}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>

          {/* User Info */}
          <div className="flex-1 text-center sm:text-left">
            <h2 className="text-xl font-bold text-slate-900">{currentUser.name}</h2>
            <p className="text-slate-500 text-sm">{currentUser.email}</p>
            <div className="flex flex-wrap gap-2 justify-center sm:justify-start mt-3">
              <span className="inline-flex items-center gap-1.5 bg-orange-50 text-orange-700 border border-orange-200 text-xs font-bold px-3 py-1 rounded-full capitalize">
                <CheckCircle2 size={12} /> {currentUser.role}
              </span>
              <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border ${
                currentUser.status === 'Active'
                  ? 'bg-green-50 text-green-700 border-green-200'
                  : 'bg-red-50 text-red-600 border-red-200'
              }`}>
                {currentUser.status}
              </span>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-col gap-2 flex-shrink-0">
            <button
              onClick={() => navigate('/order-status')}
              className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
            >
              <Package size={16} className="text-orange-500" /> Order Status
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
            >
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>

        {/* ── Profile Form Card ─────────────────────────────────────────────── */}
        <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Profile Information</h3>
              <p className="text-slate-500 text-xs mt-0.5">Your personal details visible to the restaurant.</p>
            </div>
            {saveState === 'success' && (
              <span className="flex items-center gap-1.5 text-xs font-bold text-green-600 bg-green-50 border border-green-200 px-3 py-1.5 rounded-full">
                <CheckCircle2 size={13} /> Saved!
              </span>
            )}
          </div>

          {/* Personal Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Full Name"
              id="name"
              icon={<User size={16} />}
              error={errors.name?.message}
              placeholder="John Doe"
              registration={register('name')}
            />
            <InputField
              label="Email Address"
              id="email"
              icon={<Mail size={16} />}
              disabled
              placeholder={currentUser.email}
              registration={{}}
            />
            <InputField
              label="Phone Number"
              id="phone"
              icon={<Phone size={16} />}
              error={errors.phone?.message}
              placeholder="+1 (555) 000-0000"
              type="tel"
              registration={register('phone')}
            />
          </div>

          {/* Address Fields */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <MapPin size={16} className="text-orange-500" />
              <h4 className="text-sm font-bold text-slate-700 uppercase tracking-widest">Delivery Address</h4>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <InputField
                  label="Street"
                  id="street"
                  icon={<MapPin size={16} />}
                  error={errors.street?.message}
                  placeholder="123 Main Street"
                  registration={register('street')}
                />
              </div>
              <InputField
                label="City"
                id="city"
                icon={<MapPin size={16} />}
                error={errors.city?.message}
                placeholder="New York"
                registration={register('city')}
              />
              <InputField
                label="State"
                id="state"
                icon={<MapPin size={16} />}
                error={errors.state?.message}
                placeholder="NY"
                registration={register('state')}
              />
              <InputField
                label="ZIP Code"
                id="zipCode"
                icon={<MapPin size={16} />}
                error={errors.zipCode?.message}
                placeholder="10001"
                registration={register('zipCode')}
              />
            </div>
          </div>

          {saveState === 'error' && (
            <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 px-4 py-3 rounded-xl">
              <AlertCircle size={16} /> {saveError}
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={!isDirty || saveState === 'saving'}
              className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold px-8 py-3 rounded-2xl transition-colors shadow-sm shadow-orange-500/30"
            >
              {saveState === 'saving' ? (
                <><Loader2 size={16} className="animate-spin" /> Saving...</>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

export default AccountPage;
