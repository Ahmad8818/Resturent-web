import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Phone, MapPin, Calendar, Camera, Edit2, Save, X, AlertCircle, CheckCircle, ShieldCheck, Lock, QrCode, RefreshCw, Loader2, Key } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { ProtectedRoute } from '../routes/ProtectedRoute';
import { UserData, IAddress } from '../types';
import api from '../config/api';

const AccountPage: React.FC = () => {
    const navigate = useNavigate();
    const { user, updateProfile, updateAvatar, isLoading, error, clearError } = useAuth();

    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState<{ name: string; phone: string; address: Required<IAddress> }>({
        name: '',
        phone: '',
        address: {
            street: '',
            city: '',
            state: '',
            zipCode: '',
        },
    });
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [avatarPreview, setAvatarPreview] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [formErrors, setFormErrors] = useState<Record<string, string>>({});

    // 2FA state hooks
    const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
    const [backupCodesRemaining, setBackupCodesRemaining] = useState(0);
    const [twoFactorLoading, setTwoFactorLoading] = useState(false);
    const [twoFactorSetupData, setTwoFactorSetupData] = useState<{ qrCode: string; backupCodes: string[]; secret: string } | null>(null);
    const [totpToken, setTotpToken] = useState('');
    const [passwordToDisable2FA, setPasswordToDisable2FA] = useState('');
    const [showDisableModal, setShowDisableModal] = useState(false);

    // Initialize form data
    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || '',
                phone: user.phone || '',
                address: {
                    street: user.address?.street || '',
                    city: user.address?.city || '',
                    state: user.address?.state || '',
                    zipCode: user.address?.zipCode || '',
                },
            });
            setAvatarPreview(user.avatar?.url || '');
        }
    }, [user]);

    useEffect(() => {
        return () => clearError();
    }, [clearError]);

    // Fetch 2FA status on mount
    const fetch2FAStatus = async () => {
        try {
            const res = await api.get('/auth/2fa/status');
            setTwoFactorEnabled(res.data.data.twoFactorEnabled);
            setBackupCodesRemaining(res.data.data.backupCodesRemaining);
        } catch (err) {
            console.error('Failed to fetch 2FA status');
        }
    };

    useEffect(() => {
        fetch2FAStatus();
    }, []);

    const handleSetup2FA = async () => {
        try {
            setTwoFactorLoading(true);
            const res = await api.post('/auth/2fa/setup');
            setTwoFactorSetupData(res.data.data);
            toast.success('Scan the QR code to proceed');
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Failed to initialize 2FA setup');
        } finally {
            setTwoFactorLoading(false);
        }
    };

    const handleVerifySetup2FA = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!twoFactorSetupData || !totpToken) return;
        try {
            setTwoFactorLoading(true);
            await api.post('/auth/2fa/verify-setup', {
                secret: twoFactorSetupData.secret,
                token: totpToken,
                backupCodes: twoFactorSetupData.backupCodes
            });
            toast.success('Two-Factor Authentication activated successfully');
            setTwoFactorSetupData(null);
            setTotpToken('');
            fetch2FAStatus();
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Invalid activation code. Please try again.');
        } finally {
            setTwoFactorLoading(false);
        }
    };

    const handleDisable2FA = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setTwoFactorLoading(true);
            await api.post('/auth/2fa/disable', { password: passwordToDisable2FA });
            toast.success('Two-Factor Authentication disabled successfully');
            setShowDisableModal(false);
            setPasswordToDisable2FA('');
            fetch2FAStatus();
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Invalid password. Disabling failed.');
        } finally {
            setTwoFactorLoading(false);
        }
    };

    // Make toast fallbacks safe by importing or declaring a toast proxy
    const toast = {
        success: (msg: string) => setSuccessMessage(msg),
        error: (msg: string) => alert(msg)
    };

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setAvatarFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatarPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        if (name.startsWith('address.')) {
            const field = name.split('.')[1];
            setFormData((prev) => ({
                ...prev,
                address: { ...prev.address, [field]: value },
            }));
        } else {
            setFormData((prev) => ({ ...prev, [name]: value }));
        }
        if (formErrors[name]) {
            setFormErrors((prev) => ({ ...prev, [name]: '' }));
        }
    };

    const validateForm = (): boolean => {
        const errors: Record<string, string> = {};

        if (!formData.name.trim()) {
            errors.name = 'Name is required';
        } else if (formData.name.trim().length < 2) {
            errors.name = 'Name must be at least 2 characters';
        }

        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!validateForm()) return;

        try {
            setIsSubmitting(true);
            setSuccessMessage('');

            // Upload avatar if changed
            if (avatarFile) {
                await updateAvatar(avatarFile);
            }

            // Update profile
            const updateData: Partial<UserData> = {
                name: formData.name,
                phone: formData.phone,
            };
            
            if (formData.address.street || formData.address.city || formData.address.state || formData.address.zipCode) {
                updateData.address = {
                    street: formData.address.street,
                    city: formData.address.city,
                    state: formData.address.state,
                    zipCode: formData.address.zipCode,
                };
            }

            await updateProfile(updateData);

            setSuccessMessage('Profile updated successfully!');
            setIsEditing(false);
            setAvatarFile(null);
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (err) {
            // Error handled by useAuth
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCancel = () => {
        setIsEditing(false);
        setAvatarFile(null);
        setFormErrors({});
        if (user) {
            setFormData({
                name: user.name || '',
                phone: user.phone || '',
                address: {
                street: user.address?.street || '',
                city: user.address?.city || '',
                state: user.address?.state || '',
                zipCode: user.address?.zipCode || '',
    },
});
            setAvatarPreview(user.avatar?.url || '');
        }
    };

    if (!user) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <ProtectedRoute>
            <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 p-4 md:p-8">
                <div className="max-w-2xl mx-auto">
                    {/* Header */}
                    <div className="mb-8">
                        <button
                            onClick={() => navigate('/')}
                            className="flex items-center gap-2 text-gray-400 hover:text-gray-200 transition-colors mb-6"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                            Back to Dashboard
                        </button>
                        <h1 className="text-4xl font-bold text-white mb-2">Account Settings</h1>
                        <p className="text-gray-400">Manage your profile and personal information</p>
                    </div>

                    {/* Success message */}
                    {successMessage && (
                        <div className="mb-6 p-4 bg-green-500/20 border border-green-500/50 rounded-lg flex gap-3 animate-fadeIn">
                            <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                            <p className="text-green-200 text-sm font-medium">{successMessage}</p>
                        </div>
                    )}

                    {/* Error message */}
                    {error && (
                        <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg flex gap-3 animate-fadeIn">
                            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                            <p className="text-red-200 text-sm font-medium">{error}</p>
                        </div>
                    )}

                    {/* Main card */}
                    <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl shadow-2xl overflow-hidden">
                        <form onSubmit={handleSubmit}>
                            {/* Avatar section */}
                            <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 border-b border-white/10 p-8">
                                <div className="flex flex-col sm:flex-row items-center gap-6">
                                    <div className="relative">
                                        {avatarPreview ? (
                                            <img
                                                src={avatarPreview}
                                                alt="Avatar"
                                                className="w-32 h-32 rounded-full border-4 border-blue-500 object-cover"
                                            />
                                        ) : (
                                            <div className="w-32 h-32 rounded-full border-4 border-blue-500 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                                                <User className="w-16 h-16 text-white/80" />
                                            </div>
                                        )}
                                        {isEditing && (
                                            <label className="absolute bottom-0 right-0 bg-blue-600 hover:bg-blue-700 text-white rounded-full p-3 cursor-pointer transition-colors shadow-lg">
                                                <Camera className="w-5 h-5" />
                                                <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                                            </label>
                                        )}
                                    </div>
                                    <div className="text-center sm:text-left">
                                        <h2 className="text-2xl font-bold text-white mb-2">{user.name}</h2>
                                        <p className="text-gray-400 mb-1 flex items-center gap-2 justify-center sm:justify-start">
                                            <Mail className="w-4 h-4" />
                                            {user.email}
                                        </p>
                                        <div className="flex gap-2 justify-center sm:justify-start">
                                            <span className="px-3 py-1 bg-blue-500/30 border border-blue-500/50 text-blue-300 text-xs font-semibold rounded-full">
                                                {user.role === 'admin' ? '👑 Admin' : '👤 User'}
                                            </span>
                                            <span
                                                className={`px-3 py-1 text-xs font-semibold rounded-full border ${
                                                    user.status === 'Active'
                                                        ? 'bg-green-500/30 border-green-500/50 text-green-300'
                                                        : 'bg-red-500/30 border-red-500/50 text-red-300'
                                                }`}
                                            >
                                                {user.status}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Profile form */}
                            <div className="p-8 space-y-6">
                                {/* Name */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-200 mb-2">Full Name</label>
                                    <div className="relative group">
                                        <User className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            disabled={!isEditing}
                                            className={`w-full pl-10 pr-4 py-3 bg-white/5 border rounded-lg outline-none transition-all placeholder-gray-500 text-white ${
                                                isEditing ? 'border-white/20 focus:border-blue-500/50 focus:bg-white/10' : 'border-white/10 cursor-not-allowed opacity-75'
                                            } ${formErrors.name ? 'border-red-500/50 bg-red-500/5' : ''}`}
                                        />
                                    </div>
                                    {formErrors.name && <p className="text-red-400 text-sm mt-1">{formErrors.name}</p>}
                                </div>

                                {/* Email (read-only) */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-200 mb-2">Email Address</label>
                                    <div className="relative group">
                                        <Mail className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                                        <input
                                            type="email"
                                            value={user.email}
                                            disabled
                                            className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-gray-400 cursor-not-allowed opacity-75"
                                        />
                                    </div>
                                    <p className="text-gray-500 text-xs mt-1">Email cannot be changed</p>
                                </div>

                                {/* Phone */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-200 mb-2">Phone Number</label>
                                    <div className="relative group">
                                        <Phone className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleInputChange}
                                            disabled={!isEditing}
                                            placeholder="+1 (555) 123-4567"
                                            className={`w-full pl-10 pr-4 py-3 bg-white/5 border rounded-lg outline-none transition-all placeholder-gray-500 text-white ${
                                                isEditing ? 'border-white/20 focus:border-blue-500/50 focus:bg-white/10' : 'border-white/10 cursor-not-allowed opacity-75'
                                            }`}
                                        />
                                    </div>
                                </div>

                                {/* Address section */}
                                <div className="border-t border-white/10 pt-6">
                                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                                        <MapPin className="w-5 h-5 text-blue-400" />
                                        Address Information
                                    </h3>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {/* Street */}
                                        <input
                                            type="text"
                                            name="address.street"
                                            value={formData.address.street}
                                            onChange={handleInputChange}
                                            disabled={!isEditing}
                                            placeholder="Street Address"
                                            className={`col-span-full pl-4 pr-4 py-3 bg-white/5 border rounded-lg outline-none transition-all placeholder-gray-500 text-white ${
                                                isEditing ? 'border-white/20 focus:border-blue-500/50 focus:bg-white/10' : 'border-white/10 cursor-not-allowed opacity-75'
                                            }`}
                                        />

                                        {/* City */}
                                        <input
                                            type="text"
                                            name="address.city"
                                            value={formData.address.city}
                                            onChange={handleInputChange}
                                            disabled={!isEditing}
                                            placeholder="City"
                                            className={`px-4 py-3 bg-white/5 border rounded-lg outline-none transition-all placeholder-gray-500 text-white ${
                                                isEditing ? 'border-white/20 focus:border-blue-500/50 focus:bg-white/10' : 'border-white/10 cursor-not-allowed opacity-75'
                                            }`}
                                        />

                                        {/* State */}
                                        <input
                                            type="text"
                                            name="address.state"
                                            value={formData.address.state}
                                            onChange={handleInputChange}
                                            disabled={!isEditing}
                                            placeholder="State"
                                            className={`px-4 py-3 bg-white/5 border rounded-lg outline-none transition-all placeholder-gray-500 text-white ${
                                                isEditing ? 'border-white/20 focus:border-blue-500/50 focus:bg-white/10' : 'border-white/10 cursor-not-allowed opacity-75'
                                            }`}
                                        />

                                        {/* Zip Code */}
                                        <input
                                            type="text"
                                            name="address.zipCode"
                                            value={formData.address.zipCode}
                                            onChange={handleInputChange}
                                            disabled={!isEditing}
                                            placeholder="Zip Code"
                                            className={`px-4 py-3 bg-white/5 border rounded-lg outline-none transition-all placeholder-gray-500 text-white ${
                                                isEditing ? 'border-white/20 focus:border-blue-500/50 focus:bg-white/10' : 'border-white/10 cursor-not-allowed opacity-75'
                                            }`}
                                        />
                                    </div>
                                </div>

                                {/* Account info  */}
                                <div className="border-t border-white/10 pt-6">
                                    <h3 className="text-lg font-semibold text-white mb-4">Account Information</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
                                            <p className="text-gray-400 text-sm mb-1">Account Created</p>
                                            <p className="text-white font-medium">{new Date(user.createdAt).toLocaleDateString()}</p>
                                        </div>
                                        <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
                                            <p className="text-gray-400 text-sm mb-1">Last Updated</p>
                                            <p className="text-white font-medium">{new Date(user.updatedAt).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Action buttons */}
                                <div className="border-t border-white/10 pt-6 flex gap-4">
                                    {!isEditing ? (
                                        <button
                                            type="button"
                                            onClick={() => setIsEditing(true)}
                                            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-lg hover:shadow-blue-500/50"
                                        >
                                            <Edit2 className="w-5 h-5" />
                                            Edit Profile
                                        </button>
                                    ) : (
                                        <>
                                            <button
                                                type="submit"
                                                disabled={isSubmitting || isLoading}
                                                className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-lg hover:shadow-green-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {isSubmitting || isLoading ? (
                                                    <>
                                                        <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                                        Saving...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Save className="w-5 h-5" />
                                                        Save Changes
                                                    </>
                                                )}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleCancel}
                                                className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold rounded-lg transition-all duration-200"
                                            >
                                                <X className="w-5 h-5" />
                                                Cancel
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </div>

            {/* Disable 2FA Password Prompt Modal */}
            {showDisableModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
                    <div className="w-full max-w-sm bg-[#0F1424] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
                        <div className="p-5 border-b border-white/10 flex justify-between items-center bg-white/2">
                            <h2 className="text-lg font-bold text-white flex items-center gap-2">
                                <ShieldCheck className="w-5 h-5 text-red-400" />
                                Disable 2FA Protection
                            </h2>
                            <button onClick={() => setShowDisableModal(false)} className="text-gray-400 hover:text-white">✕</button>
                        </div>
                        <form onSubmit={handleDisable2FA} className="p-5 space-y-4">
                            <p className="text-xs text-gray-400 leading-relaxed">
                                Enter your login password to confirm disabling Two-Factor Authentication protection. Your account security level will be reduced.
                            </p>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Password</label>
                                <input
                                    type="password"
                                    required
                                    value={passwordToDisable2FA}
                                    onChange={(e) => setPasswordToDisable2FA(e.target.value)}
                                    placeholder="Enter your current password"
                                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 focus:border-red-500/50 rounded-xl outline-none text-white text-sm"
                                />
                            </div>
                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowDisableModal(false)}
                                    className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-lg text-xs font-bold"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={!passwordToDisable2FA || twoFactorLoading}
                                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1.5"
                                >
                                    {twoFactorLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                                    Disable 2FA
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
                @keyframes fadeIn {
                    from {
                        opacity: 0;
                        transform: translateY(-10px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                .animate-fadeIn {
                    animation: fadeIn 0.3s ease-out;
                }
            `}</style>
        </ProtectedRoute>
    );
};

export default AccountPage;
