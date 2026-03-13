import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, Phone, AlertCircle, Check } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const SignupPage: React.FC = () => {
    const navigate = useNavigate();
    const { signup, isLoading, error, clearError, isAuthenticated } = useAuth();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        phone: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [formErrors, setFormErrors] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [passwordStrength, setPasswordStrength] = useState(0);


    // Clear error message
    useEffect(() => {
        return () => clearError();
    }, [clearError]);

    // Calculate password strength
    useEffect(() => {
        if (!formData.password) {
            setPasswordStrength(0);
            return;
        }

        let strength = 0;
        if (formData.password.length >= 6) strength += 1;
        if (formData.password.length >= 8) strength += 1;
        if (/[A-Z]/.test(formData.password)) strength += 1;
        if (/[0-9]/.test(formData.password)) strength += 1;
        if (/[!@#$%^&*]/.test(formData.password)) strength += 1;

        setPasswordStrength(strength);
    }, [formData.password]);

    const getPasswordStrengthText = () => {
        switch (passwordStrength) {
            case 0:
                return { text: 'Very Weak', color: 'text-red-500', bg: 'bg-red-500' };
            case 1:
                return { text: 'Weak', color: 'text-orange-500', bg: 'bg-orange-500' };
            case 2:
                return { text: 'Fair', color: 'text-yellow-500', bg: 'bg-yellow-500' };
            case 3:
                return { text: 'Good', color: 'text-lime-500', bg: 'bg-lime-500' };
            case 4:
            case 5:
                return { text: 'Strong', color: 'text-green-500', bg: 'bg-green-500' };
            default:
                return { text: 'Very Weak', color: 'text-red-500', bg: 'bg-red-500' };
        }
    };

    const validateForm = (): boolean => {
        const errors: Record<string, string> = {};

        if (!formData.name.trim()) {
            errors.name = 'Name is required';
        } else if (formData.name.trim().length < 2) {
            errors.name = 'Name must be at least 2 characters';
        }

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

        if (formData.password !== formData.confirmPassword) {
            errors.confirmPassword = 'Passwords do not match';
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (formErrors[name]) {
            setFormErrors((prev) => ({ ...prev, [name]: '' }));
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!validateForm()) return;

        try {
            setIsSubmitting(true);
            await signup(formData.name, formData.email, formData.password, formData.phone);
            navigate('/verify-email', { state: { email: formData.email } });
        } catch (err) {
            // Error is handled by useAuth hook
        } finally {
            setIsSubmitting(false);
        }
    };

    const strengthText = getPasswordStrengthText();

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4 py-8">
            {/* Animated background elements */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse" style={{ animation: 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}></div>
            </div>

            <div className="relative w-full max-w-md">
                {/* Glassmorphism container */}
                <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl shadow-2xl p-8 overflow-hidden">
                    <div className="relative z-10">
                        {/* Header */}
                        <div className="text-center mb-8">
                            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl mx-auto mb-4 flex items-center justify-center shadow-lg">
                                <User className="w-8 h-8 text-white" />
                            </div>
                            <h1 className="text-3xl font-bold text-white mb-2">Create Account</h1>
                            <p className="text-gray-300 text-sm">Join our restaurant admin platform</p>
                        </div>

                        {/* Error message */}
                        {(error || Object.keys(formErrors).length > 0) && (
                            <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg flex gap-3 animate-fadeIn">
                                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="text-red-200 text-sm font-medium">{error || 'Please check your input'}</p>
                                    {Object.keys(formErrors).length > 0 && (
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

                        {/* Signup form */}
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Name input */}
                            <div>
                                <label className="block text-sm font-medium text-gray-200 mb-2">Full Name</label>
                                <div className="relative group">
                                    <User className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        placeholder="John Doe"
                                        className={`w-full pl-10 pr-4 py-3 bg-white/5 border rounded-lg outline-none transition-all placeholder-gray-500 text-white ${formErrors.name ? 'border-red-500/50 bg-red-500/5' : 'border-white/20 focus:border-blue-500/50 focus:bg-white/10'
                                            }`}
                                    />
                                </div>
                            </div>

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
                                        className={`w-full pl-10 pr-4 py-3 bg-white/5 border rounded-lg outline-none transition-all placeholder-gray-500 text-white ${formErrors.email ? 'border-red-500/50 bg-red-500/5' : 'border-white/20 focus:border-blue-500/50 focus:bg-white/10'
                                            }`}
                                    />
                                </div>
                            </div>

                            {/* Phone input */}
                            <div>
                                <label className="block text-sm font-medium text-gray-200 mb-2">Phone Number (Optional)</label>
                                <div className="relative group">
                                    <Phone className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        placeholder="+1 (555) 123-4567"
                                        className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg outline-none transition-all placeholder-gray-500 text-white focus:border-blue-500/50 focus:bg-white/10"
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
                                        className={`w-full pl-10 pr-12 py-3 bg-white/5 border rounded-lg outline-none transition-all placeholder-gray-500 text-white ${formErrors.password ? 'border-red-500/50 bg-red-500/5' : 'border-white/20 focus:border-blue-500/50 focus:bg-white/10'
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
                                {formData.password && (
                                    <div className="mt-2">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-xs text-gray-400">Password strength:</span>
                                            <span className={`text-xs font-semibold ${strengthText.color}`}>{strengthText.text}</span>
                                        </div>
                                        <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full ${strengthText.bg} transition-all duration-300`}
                                                style={{ width: `${(passwordStrength / 5) * 100}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Confirm Password input */}
                            <div>
                                <label className="block text-sm font-medium text-gray-200 mb-2">Confirm Password</label>
                                <div className="relative group">
                                    <Lock className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
                                    <input
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        name="confirmPassword"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        placeholder="••••••"
                                        className={`w-full pl-10 pr-12 py-3 bg-white/5 border rounded-lg outline-none transition-all placeholder-gray-500 text-white ${formErrors.confirmPassword ? 'border-red-500/50 bg-red-500/5' : 'border-white/20 focus:border-blue-500/50 focus:bg-white/10'
                                            }`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-200 transition-colors"
                                    >
                                        {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                                {formData.confirmPassword && formData.password === formData.confirmPassword && (
                                    <div className="mt-2 flex items-center gap-2 text-green-400 text-xs">
                                        <Check className="w-4 h-4" />
                                        Passwords match
                                    </div>
                                )}
                            </div>

                            {/* Submit button */}
                            <button
                                type="submit"
                                disabled={isSubmitting || isLoading}
                                className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-lg hover:shadow-blue-500/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-6"
                            >
                                {isSubmitting || isLoading ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                        Creating Account...
                                    </>
                                ) : (
                                    'Create Account'
                                )}
                            </button>
                        </form>

                        {/* Login link */}
                        <p className="text-center text-gray-400 text-sm mt-6">
                            Already have an account?{' '}
                            <Link to="/login" className="text-blue-400 hover:text-blue-300 font-semibold transition-colors">
                                Sign in here
                            </Link>
                        </p>
                    </div>
                </div>

                <p className="text-center text-gray-500 text-xs mt-6">Secure Account Creation • Data Safety Guaranteed</p>
            </div>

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

export default SignupPage;
