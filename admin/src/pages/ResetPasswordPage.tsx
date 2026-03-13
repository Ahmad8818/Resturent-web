import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Lock, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const ResetPasswordPage: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { resetPassword, isLoading, error, clearError } = useAuth();

    const [email, setEmail] = useState(location.state?.email || '');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    useEffect(() => {
        return () => clearError();
    }, [clearError]);

    const validateForm = (): boolean => {
        if (!email) {
            setErrorMsg('Email is required');
            return false;
        }
        if (!otp || otp.length !== 6) {
            setErrorMsg('Please enter a valid 6-digit OTP');
            return false;
        }
        if (!newPassword || newPassword.length < 6) {
            setErrorMsg('Password must be at least 6 characters');
            return false;
        }
        if (newPassword !== confirmPassword) {
            setErrorMsg('Passwords do not match');
            return false;
        }
        return true;
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMsg('');
        setSuccessMsg('');

        if (!validateForm()) return;

        try {
            setIsSubmitting(true);
            await resetPassword(email, otp, newPassword);
            setSuccessMsg('Password reset successfully! Redirecting to login...');
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            setErrorMsg(error || 'Password reset failed');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4">
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse" style={{ animation: 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}></div>
            </div>

            <div className="relative w-full max-w-md">
                <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl shadow-2xl p-8">
                    <div className="relative z-10">
                        <div className="mb-4">
                            <Link
                                to="/login"
                                className="flex items-center gap-2 text-gray-400 hover:text-gray-200 transition-colors"
                            >
                                <ArrowLeft className="w-5 h-5" />
                                Back to Login
                            </Link>
                        </div>

                        <div className="text-center mb-8">
                            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl mx-auto mb-4 flex items-center justify-center shadow-lg">
                                <Lock className="w-8 h-8 text-white" />
                            </div>
                            <h1 className="text-3xl font-bold text-white mb-2">Reset Password</h1>
                            <p className="text-gray-300 text-sm">Create a strong new password for your account</p>
                        </div>

                        {errorMsg && (
                            <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg flex gap-3">
                                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                                <p className="text-red-200 text-sm">{errorMsg}</p>
                            </div>
                        )}

                        {successMsg && (
                            <div className="mb-6 p-4 bg-green-500/20 border border-green-500/50 rounded-lg flex gap-3">
                                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                                <p className="text-green-200 text-sm">{successMsg}</p>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-200 mb-2">Email Address</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg outline-none placeholder-gray-500 text-white focus:border-blue-500/50 focus:bg-white/10"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-200 mb-2">Reset Code (OTP)</label>
                                <input
                                    type="text"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                    placeholder="000000"
                                    maxLength={6}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg outline-none placeholder-gray-500 text-white focus:border-blue-500/50 focus:bg-white/10 text-center text-2xl tracking-widest font-mono"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-200 mb-2">New Password</label>
                                <div className="relative group">
                                    <Lock className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        placeholder="••••••"
                                        className="w-full pl-10 pr-12 py-3 bg-white/5 border border-white/20 rounded-lg outline-none placeholder-gray-500 text-white focus:border-blue-500/50 focus:bg-white/10 transition-all"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-200 transition-colors"
                                    >
                                        {showPassword ? (
                                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M19.07 4.93L17.65 6.35C19.07 7.74 20.13 9.48 20.13 11.5C20.13 15.64 16.74 19 12.5 19C10.48 19 8.74 17.94 7.35 16.65L4.93 19.07C6.51 20.5 8.54 21.39 10.88 21.39C15.76 21.39 19.87 17.28 19.87 12.4C19.87 10.06 18.98 8.03 17.56 6.45L19.07 4.93M12 7C8.14 7 4.95 9.71 4.28 13.2L2.92 11.84C2.14 13.06 1.73 14.47 1.73 16C1.73 19.18 4.18 21.67 7.35 21.67C8.86 21.67 10.27 21.25 11.49 20.47L10.13 19.11C7.84 18.5 6.05 16.71 6.05 14.5C6.05 12.97 6.73 11.6 7.81 10.73L5.35 13.2C4.68 10.2 7.31 7.8 10.5 7.8C12.07 7.8 13.47 8.35 14.55 9.25L13.19 7.89C12.69 7.93 12.36 7.98 11.88 7.98L12 7Z" />
                                            </svg>
                                        ) : (
                                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 15c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm0-5c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1z" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-200 mb-2">Confirm Password</label>
                                <div className="relative group">
                                    <Lock className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
                                    <input
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="••••••"
                                        className="w-full pl-10 pr-12 py-3 bg-white/5 border border-white/20 rounded-lg outline-none placeholder-gray-500 text-white focus:border-blue-500/50 focus:bg-white/10 transition-all"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-200 transition-colors"
                                    >
                                        {showConfirmPassword ? (
                                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M19.07 4.93L17.65 6.35C19.07 7.74 20.13 9.48 20.13 11.5C20.13 15.64 16.74 19 12.5 19C10.48 19 8.74 17.94 7.35 16.65L4.93 19.07C6.51 20.5 8.54 21.39 10.88 21.39C15.76 21.39 19.87 17.28 19.87 12.4C19.87 10.06 18.98 8.03 17.56 6.45L19.07 4.93M12 7C8.14 7 4.95 9.71 4.28 13.2L2.92 11.84C2.14 13.06 1.73 14.47 1.73 16C1.73 19.18 4.18 21.67 7.35 21.67C8.86 21.67 10.27 21.25 11.49 20.47L10.13 19.11C7.84 18.5 6.05 16.71 6.05 14.5C6.05 12.97 6.73 11.6 7.81 10.73L5.35 13.2C4.68 10.2 7.31 7.8 10.5 7.8C12.07 7.8 13.47 8.35 14.55 9.25L13.19 7.89C12.69 7.93 12.36 7.98 11.88 7.98L12 7Z" />
                                            </svg>
                                        ) : (
                                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 15c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm0-5c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1z" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting || isLoading}
                                className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-6"
                            >
                                {isSubmitting || isLoading ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                        Resetting...
                                    </>
                                ) : (
                                    'Reset Password'
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResetPasswordPage;
