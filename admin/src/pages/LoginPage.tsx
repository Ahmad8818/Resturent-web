import React, { useState, useEffect } from 'react';
import { isAxiosError } from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, AlertCircle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { signInWithPopup } from '@firebase/auth';
import { auth, googleProvider } from '../config/firebase';
import { staffHome } from '../routes/staffAccess';

const LoginPage: React.FC = () => {
    const navigate = useNavigate();
    const { login, googleLogin, isLoading, error, clearError, isAuthenticated, user } = useAuth();

    const [formData, setFormData] = useState({ email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [formErrors, setFormErrors] = useState<{ email?: string; password?: string }>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [googleChallenge, setGoogleChallenge] = useState<{ idToken: string; email: string } | null>(null);
    const [googleCode, setGoogleCode] = useState('');

    // Redirect if already authenticated
    useEffect(() => {
        if (isAuthenticated && user) {
            navigate(staffHome(user.role) ?? '/unauthorized', { replace: true });
        }
    }, [isAuthenticated, user, navigate]);

    // Clear error message
    useEffect(() => {
        return () => clearError();
    }, [clearError]);

    const validateForm = (): boolean => {
        const errors: typeof formErrors = {};

        if (!formData.email) {
            errors.email = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            errors.email = 'Please enter a valid email';
        }

        if (!formData.password) {
            errors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            errors.password = 'Password must be at least 6 characters';
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        // Clear error for this field
        if (formErrors[name as keyof typeof formErrors]) {
            setFormErrors((prev) => ({ ...prev, [name]: undefined }));
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!validateForm()) return;

        try {
            setIsSubmitting(true);
            await login(formData.email.trim(), formData.password);
        } catch (err) {
            if (isAxiosError(err) && err.response?.status === 401 &&
                err.response.data?.code === 'STAFF_EMAIL_VERIFICATION_REQUIRED' &&
                typeof err.response.data.data?.challenge === 'string') {
                navigate('/verify-email', { state: { email: formData.email.trim(), challenge: err.response.data.data.challenge } });
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleGoogleLogin = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!auth) return;
        let identity = googleChallenge;
        try {
            setIsSubmitting(true);
            clearError();
            setFormErrors({});
            if (!identity) {
                const { user } = await signInWithPopup(auth, googleProvider);
                identity = { idToken: await user.getIdToken(), email: user.email ?? 'your email' };
            }
            await googleLogin(identity.idToken, googleChallenge ? googleCode : undefined);
            setGoogleChallenge(null);
            setGoogleCode('');
            
        } catch (err) {
            if (isAxiosError(err) && err.response?.data?.code === 'GOOGLE_LINK_CODE_REQUIRED') {
                clearError();
                setGoogleChallenge(identity);
            } else if (!isAxiosError(err)) {
                setFormErrors({ email: 'Google sign-in could not finish. Please try again.' });
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4">
            {/* Animated background elements */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse" style={{ animation: 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}></div>
            </div>

            <div className="relative w-full max-w-md">
                {/* Glassmorphism container */}
                <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl shadow-2xl p-8 overflow-hidden">
                    {/* Decorative gradient border */}
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-blue-500/0 to-purple-500/0 pointer-events-none rounded-2xl"></div>

                    <div className="relative z-10">
                        {/* Header */}
                        <div className="text-center mb-8">
                            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl mx-auto mb-4 flex items-center justify-center shadow-lg">
                                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m0 0h6m-6-6H6m0 0H0m0 0v6" />
                                </svg>
                            </div>
                            <h1 className="text-3xl font-bold text-white mb-2">Welcome Back</h1>
                            <p className="text-gray-300 text-sm">Sign in to your staff dashboard</p>
                        </div>

                        {/* Error message */}
                        {(error || Object.keys(formErrors).length > 0) && (
                            <div role="alert" className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg flex gap-3 animate-fadeIn">
                                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="text-red-200 text-sm font-medium">{error || 'Please check your input'}</p>
                                    {Object.values(formErrors).some(Boolean) && (
                                        <ul className="text-red-200 text-sm mt-2 space-y-1">
                                            {Object.entries(formErrors).map(
                                                ([key, value]) =>
                                                    value && <li key={key}>• {value}</li>,
                                            )}
                                        </ul>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Login form */}
                        <form onSubmit={handleSubmit} className="space-y-5">
                            {/* Email input */}
                            <div>
                                <label className="block text-sm font-medium text-gray-200 mb-2">Email Address</label>
                                <div className="relative group">
                                    <Mail className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="your@email.com"
                                        className={`w-full pl-10 pr-4 py-3 bg-white/5 border rounded-lg outline-none transition-all placeholder-gray-500 text-white ${
                                            formErrors.email ? 'border-red-500/50 bg-red-500/5' : 'border-white/20 focus:border-blue-500/50 focus:bg-white/10'
                                        }`}
                                    />
                                </div>
                            </div>

                            {/* Password input */}
                            <div>
                                <label className="block text-sm font-medium text-gray-200 mb-2">Password</label>
                                <div className="relative group">
                                    <Lock className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="••••••"
                                        className={`w-full pl-10 pr-12 py-3 bg-white/5 border rounded-lg outline-none transition-all placeholder-gray-500 text-white ${
                                            formErrors.password ? 'border-red-500/50 bg-red-500/5' : 'border-white/20 focus:border-blue-500/50 focus:bg-white/10'
                                        }`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-200 transition-colors"
                                    >
                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>

                            {/* Forgot password link */}
                            <div className="flex justify-end">
                                <Link
                                    to="/forgot-password"
                                    state={{ email: formData.email.trim() }}
                                    className="text-sm text-blue-400 hover:text-blue-300 transition-colors font-medium"
                                >
                                    Forgot password?
                                </Link>
                            </div>

                            {/* Submit button */}
                            <button
                                type="submit"
                                disabled={isSubmitting || isLoading}
                                className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-lg hover:shadow-blue-500/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {isSubmitting || isLoading ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                        Signing in...
                                    </>
                                ) : (
                                    'Sign In'
                                )}
                            </button>
                        </form>

                        {auth && <>
                        <div className="relative my-6">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-white/10"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-2 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-gray-400">Or continue with</span>
                            </div>
                        </div>

                        {/* Google login */}
                        <form onSubmit={handleGoogleLogin}>
                        {googleChallenge && <label className="block mb-3 text-sm text-gray-200">
                            Enter the 6-digit code sent to {googleChallenge.email}
                            <input aria-label="Google sign-in code" autoComplete="one-time-code" inputMode="numeric"
                                pattern="[0-9]{6}" maxLength={6} required autoFocus value={googleCode}
                                onChange={event => setGoogleCode(event.target.value)}
                                className="mt-2 w-full rounded-lg bg-slate-800 border border-white/20 px-3 py-2" />
                        </label>}
                        <button
                            type="submit"
                            disabled={isSubmitting || isLoading}
                            className="w-full py-3 px-4 border border-white/20 hover:border-white/40 bg-white/5 hover:bg-white/10 text-gray-200 font-medium rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
                        >
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                <path
                                    fill="currentColor"
                                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                />
                                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                            </svg>
                            {googleChallenge ? 'Verify and sign in' : 'Continue with Google'}
                        </button>
                        {googleChallenge && <button type="button" disabled={isSubmitting} className="mt-2 text-sm text-blue-300"
                            onClick={() => { setGoogleChallenge(null); setGoogleCode(''); clearError(); }}>
                            Start Google sign-in again
                        </button>}
                        </form>
                        </>}

                    </div>
                </div>

                {/* Bottom decorative text */}
                <p className="text-center text-gray-500 text-xs mt-6">Staff Portal • Secure Login</p>
            </div>

            {/* Add animation keyframes */}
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
        </div>
    );
};

export default LoginPage;
