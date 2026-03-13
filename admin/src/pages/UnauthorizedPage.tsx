import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, AlertCircle } from 'lucide-react';

const UnauthorizedPage: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4">
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
            </div>

            <div className="relative w-full max-w-md">
                <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl shadow-2xl p-8">
                    <div className="relative z-10 text-center">
                        <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-orange-600 rounded-xl mx-auto mb-4 flex items-center justify-center shadow-lg">
                            <Lock className="w-8 h-8 text-white" />
                        </div>

                        <h1 className="text-4xl font-bold text-white mb-2">403</h1>
                        <p className="text-2xl font-semibold text-gray-200 mb-4">Access Denied</p>

                        <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 mb-6 flex gap-3">
                            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                            <p className="text-red-200 text-sm">
                                You don't have permission to access this resource. Admin access is required.
                            </p>
                        </div>

                        <p className="text-gray-400 text-sm mb-6">
                            This admin dashboard is restricted to authorized administrators only. If you believe this is an error, please contact support.
                        </p>

                        <div className="space-y-3">
                            <button
                                onClick={() => navigate('/')}
                                className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-lg hover:shadow-blue-500/50"
                            >
                                Go to Dashboard
                            </button>
                            <button
                                onClick={() => navigate('/login')}
                                className="w-full py-3 px-4 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold rounded-lg transition-all duration-200"
                            >
                                Back to Login
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UnauthorizedPage;
