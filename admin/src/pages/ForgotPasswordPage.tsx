import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Mail, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const ForgotPasswordPage: React.FC = () => {
    const navigate = useNavigate();
    const { forgotPassword, isLoading, error, clearError } = useAuth();

    const { state } = useLocation();
    const [email, setEmail] = useState<string>(() => typeof state?.email === 'string' ? state.email : '');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [emailSent, setEmailSent] = useState(false);

    useEffect(() => {
        return () => clearError();
    }, [clearError]);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMsg('');
        setSuccessMsg('');

        if (!email) {
            setErrorMsg('Please provide your email address');
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setErrorMsg('Please enter a valid email');
            return;
        }

        try {
            setIsSubmitting(true);
            await forgotPassword(email);
            setSuccessMsg('Reset instructions have been sent to your email');
            setEmailSent(true);
            setTimeout(() => {
                navigate('/reset-password', { state: { email } });
            }, 2000);
        } catch (err) {
            setErrorMsg(error || 'Request failed');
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
                                <Mail className="w-8 h-8 text-white" />
                            </div>
                            <h1 className="text-3xl font-bold text-white mb-2">Forgot Password?</h1>
                            <p className="text-gray-300 text-sm">No worries. We'll send you reset instructions.</p>
                        </div>

                        {errorMsg && (
                            <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg flex gap-3">
                                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                                <p className="text-red-200 text-sm">{errorMsg}</p>
                            </div>
                        )}

                        {(successMsg || emailSent) && (
                            <div className="mb-6 p-4 bg-green-500/20 border border-green-500/50 rounded-lg flex gap-3">
                                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="text-green-200 text-sm font-medium">Check your email</p>
                                    <p className="text-green-200/80 text-xs mt-1">We've sent you instructions to reset your password</p>
                                </div>
                            </div>
                        )}

                        {!emailSent ? (
                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div>
                                    <label className="block text-sm font-medium text-gray-200 mb-2">Email Address</label>
                                    <div className="relative group">
                                        <Mail className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="your@email.com"
                                            className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg outline-none placeholder-gray-500 text-white focus:border-blue-500/50 focus:bg-white/10 transition-all"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting || isLoading}
                                    className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {isSubmitting || isLoading ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                            Sending...
                                        </>
                                    ) : (
                                        'Send Reset Link'
                                    )}
                                </button>
                            </form>
                        ) : (
                            <div className="space-y-5">
                                <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                                    <p className="text-blue-200 text-sm">
                                        Check your email at <strong>{email}</strong> for further instructions.
                                    </p>
                                </div>

                                <button
                                    onClick={() => navigate('/reset-password', { state: { email } })}
                                    className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg transition-all duration-200"
                                >
                                    Enter Reset Code
                                </button>
                            </div>
                        )}

                        <p className="text-center text-gray-400 text-sm mt-6">
                            Remember your password?{' '}
                            <Link to="/login" className="text-blue-400 hover:text-blue-300 font-semibold">
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ForgotPasswordPage;
