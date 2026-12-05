import React, { useState, useEffect } from 'react';
import { Link, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { isAxiosError } from 'axios';
import { authApiService } from '../services/authApi';
import { Mail, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const VerifyEmailPage: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { verifyStaffLogin, isLoading, clearError } = useAuth();

    const { email, challenge } = location.state ?? {};
    const [otp, setOtp] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    useEffect(() => {
        return () => clearError();
    }, [clearError]);

    if (typeof email !== 'string' || typeof challenge !== 'string') return <Navigate to="/login" replace />;

    const handleFailure = (err: unknown) => {
        if (isAxiosError(err) && err.response?.data?.code === 'STAFF_ACCESS_DENIED') {
            navigate('/unauthorized', { replace: true });
        } else {
            setErrorMsg(isAxiosError(err) ? err.response?.data?.message || 'Verification failed. Please try again.' : 'Verification failed. Please sign in again.');
        }
    };

    const resend = async () => {
        setIsSubmitting(true);
        setSuccessMsg('');
        setErrorMsg('');
        try {
            const nextChallenge = await authApiService.resendStaffCode(email, challenge);
            navigate('/verify-email', { replace: true, state: { email, challenge: nextChallenge } });
            setOtp('');
            setSuccessMsg('A new code has been sent. Enter the most recent code.');
        } catch (err) {
            handleFailure(err);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMsg('');
        setSuccessMsg('');

        if (!email || !otp) {
            setErrorMsg('Please provide both email and OTP');
            return;
        }

        if (otp.length !== 6) {
            setErrorMsg('OTP must be 6 digits');
            return;
        }

        try {
            setIsSubmitting(true);
            await verifyStaffLogin(email, challenge, otp);
            navigate('/', { replace: true });
        } catch (err) {
            handleFailure(err);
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
                        <div className="text-center mb-8">
                            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl mx-auto mb-4 flex items-center justify-center shadow-lg">
                                <Mail className="w-8 h-8 text-white" />
                            </div>
                            <h1 className="text-3xl font-bold text-white mb-2">Verify Email</h1>
                            <p className="text-gray-300 text-sm">Enter the OTP sent to your email</p>
                        </div>

                        {errorMsg && (
                            <div role="alert" className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg flex gap-3">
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

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-gray-200 mb-2">Email Address</label>
                                <input
                                    type="email"
                                    value={email}
                                    readOnly
                                    className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg outline-none placeholder-gray-500 text-white focus:border-blue-500/50 focus:bg-white/10"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-200 mb-2">One-Time Password (OTP)</label>
                                <input
                                    type="text"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                    placeholder="000000"
                                    maxLength={6}
                                    autoComplete="one-time-code"
                                    inputMode="numeric"
                                    className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg outline-none placeholder-gray-500 text-white focus:border-blue-500/50 focus:bg-white/10 text-center text-2xl tracking-widest font-mono"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting || isLoading}
                                className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {isSubmitting || isLoading ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                        Verifying...
                                    </>
                                ) : (
                                    'Verify Email'
                                )}
                            </button>
                        </form>

                        <p className="text-center text-gray-400 text-sm mt-6">
                            Didn't receive the code?{' '}
                            <button type="button" disabled={isSubmitting} onClick={resend} className="text-blue-400 hover:text-blue-300 font-semibold">Resend</button>
                        </p>
                        <Link to="/login" replace className="block text-center text-blue-300 text-sm mt-3">Back to sign in</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VerifyEmailPage;
