import { apiErrorMessage } from '@/utils/apiErrorMessage';
import React, { useState, ChangeEvent, FormEvent } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import FormField from '../components/common/FormField';
import Alert from '../components/ui/Alert';

interface SignupFormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone?: string;
  agreeToTerms: boolean;
}

interface PasswordStrength {
  score: number;
  feedback: string;
  color: string;
}

const SignupPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { signup } = useAuth();
  const [formData, setFormData] = useState<SignupFormData>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    agreeToTerms: false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState<PasswordStrength | null>(null);

  const calculatePasswordStrength = (password: string): PasswordStrength => {
    let score = 0;
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[^a-zA-Z\d]/.test(password)) score++;

    const strengths: PasswordStrength[] = [
      { score: 0, feedback: 'Too weak', color: 'text-rose-500' },
      { score: 1, feedback: 'Weak', color: 'text-rose-400' },
      { score: 2, feedback: 'Fair', color: 'text-amber-500' },
      { score: 3, feedback: 'Good', color: 'text-emerald-400' },
      { score: 4, feedback: 'Strong', color: 'text-emerald-500' },
      { score: 5, feedback: 'Very Strong', color: 'text-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.2)]' },
    ];

    return strengths[Math.min(score, 5)];
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    const finalValue = type === 'checkbox' ? checked : value;

    setFormData((prev) => ({
      ...prev,
      [name]: finalValue,
    }));

    if (name === 'password') {
      setPasswordStrength(calculatePasswordStrength(value));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
        setError('Please fill in all required fields');
        setIsLoading(false);
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        setError('Please enter a valid email address');
        setIsLoading(false);
        return;
      }

      if (formData.password.length < 8) {
        setError('Password must be at least 8 characters long');
        setIsLoading(false);
        return;
      }

      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match');
        setIsLoading(false);
        return;
      }

      if (!formData.agreeToTerms) {
        setError('Please agree to the Terms of Service');
        setIsLoading(false);
        return;
      }

      await signup({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone ? formData.phone : undefined,
      });

      const redirect = searchParams.get('redirect') || '/';
      navigate('/verify-email', { state: { email: formData.email, redirect } });
    } catch (err) {
      setError(apiErrorMessage(err, 'Signup failed. Please try again.'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setError('Google signup integration required. Install @react-oauth/google and configure Google API credentials.');
  };

  const strengthBars = Array.from({ length: 5 }).map((_, i) => {
    const isFilled = passwordStrength && i < passwordStrength.score;
    return (
      <div
        key={i}
        className={`h-[3px] flex-1 rounded-full transition-all duration-300 ${isFilled ? passwordStrength?.color.split(' ')[0].replace('text-', 'bg-') : 'bg-zinc-800'
          }`}
      />
    );
  });

  return (
    /* Premium Amber-Tinted Dark Gradient Canvas */
    <div className="min-h-screen bg-gradient-to-br from-black via-[#0d0a04] to-zinc-900 flex items-center justify-center p-4 relative overflow-hidden font-sans selection:bg-amber-500/30 selection:text-amber-200 py-12 sm:py-16">

      {/* SaaS Ambient Backlight Glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[25%] left-[50%] -translate-x-1/2 w-[700px] h-[450px] bg-amber-500/[0.08] rounded-full blur-[130px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[450px] h-[450px] bg-zinc-800/[0.1] rounded-full blur-[100px]" />
      </div>

      <div className="w-full max-w-[460px] relative z-10">

        {/* Luxury Translucent Card Container */}
        <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-8 sm:p-10 shadow-[0_32px_64px_-15px_rgba(0,0,0,0.9)] backdrop-blur-md relative before:absolute before:inset-0 before:rounded-2xl before:border before:border-white/[0.02] before:pointer-events-none">

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-white tracking-tight">
              Create your account
            </h1>
            <p className="text-zinc-400 text-sm mt-1.5 font-medium">
              Join us to start ordering delicious food
            </p>
          </div>

          {/* Error Alert Wrapper */}
          {error && (
            <div className="mb-6 animate-[fadeIn_0.15s_ease-out]">
              <Alert type="error" message={error} />
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4.5">
            <div>
              <FormField
                label="Full Name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                required
                className="w-full bg-zinc-950/80 border-zinc-800 text-white placeholder:text-zinc-600 focus:border-amber-500/60 focus:ring-amber-500/10 transition-all duration-200 rounded-xl text-sm"
              />
            </div>

            <div>
              <FormField
                label="Email Address"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="name@example.com"
                required
                className="w-full bg-zinc-950/80 border-zinc-800 text-white placeholder:text-zinc-600 focus:border-amber-500/60 focus:ring-amber-500/10 transition-all duration-200 rounded-xl text-sm"
              />
            </div>

            <div>
              <FormField
                label="Phone Number (Optional)"
                name="phone"
                type="tel"
                value={formData.phone || ''}
                onChange={handleChange}
                placeholder="+1 (555) 123-4567"
                className="w-full bg-zinc-950/80 border-zinc-800 text-white placeholder:text-zinc-600 focus:border-amber-500/60 focus:ring-amber-500/10 transition-all duration-200 rounded-xl text-sm"
              />
            </div>

            {/* Password Configuration with Strength Indicator */}
            <div className="relative">
              <FormField
                label="Password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
                className="w-full bg-zinc-950/80 border-zinc-800 text-white placeholder:text-zinc-600 focus:border-amber-500/60 focus:ring-amber-500/10 transition-all duration-200 rounded-xl text-sm"
                icon={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-zinc-500 hover:text-zinc-300 transition-colors focus:outline-none p-1"
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.822 7.822L21 21m-2.228-2.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                      </svg>
                    ) : (
                      <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    )}
                  </button>
                }
              />
              {formData.password && (
                <div className="mt-2.5 space-y-1.5 animate-[fadeIn_0.2s_ease-out]">
                  <div className="flex gap-1.5 w-full">{strengthBars}</div>
                  <p className={`text-[11px] font-medium tracking-wide ${passwordStrength?.color}`}>
                    Password is {passwordStrength?.feedback.toLowerCase()}
                  </p>
                </div>
              )}
            </div>

            {/* Confirm Password Field */}
            <div>
              <FormField
                label="Confirm Password"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                required
                className="w-full bg-zinc-950/80 border-zinc-800 text-white placeholder:text-zinc-600 focus:border-amber-500/60 focus:ring-amber-500/10 transition-all duration-200 rounded-xl text-sm"
              />
            </div>

            {/* Custom Checkbox */}
            <div className="pt-1">
              <label className="flex items-start gap-3 cursor-pointer group select-none">
                <input
                  type="checkbox"
                  name="agreeToTerms"
                  checked={formData.agreeToTerms}
                  onChange={handleChange}
                  className="mt-0.5 w-4 h-4 rounded bg-zinc-950 border-zinc-800 text-amber-500 focus:ring-0 focus:ring-offset-0 accent-amber-500 transition-colors"
                />
                <span className="text-zinc-400 group-hover:text-zinc-300 transition-colors text-xs leading-relaxed font-medium">
                  I agree to the{' '}
                  <Link to="/terms" target="_blank" rel="noopener noreferrer" className="text-zinc-300 hover:text-amber-500 font-semibold transition-colors">
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link to="/privacy" target="_blank" rel="noopener noreferrer" className="text-zinc-300 hover:text-amber-500 font-semibold transition-colors">
                    Privacy Policy
                  </Link>
                </span>
              </label>
            </div>

            {/* Primary Submit Action */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-3 py-3 px-4 bg-amber-500 hover:bg-amber-400 active:bg-amber-600 disabled:opacity-50 disabled:hover:bg-amber-500 disabled:cursor-not-allowed text-black font-semibold rounded-xl transition-all duration-150 shadow-lg shadow-amber-500/5 text-sm flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-black" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Creating account...</span>
                </>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          {/* Divider Line */}
          <div className="relative my-6.5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-zinc-800/60" />
            </div>
            <div className="relative flex justify-center text-[10px] font-semibold uppercase tracking-widest">
              <span className="px-3 bg-[#131316] text-zinc-500 rounded-full">Or continue with</span>
            </div>
          </div>

          {/* Social Identity Button */}
          <button
            type="button"
            onClick={handleGoogleSignup}
            disabled={isLoading}
            className="w-full py-2.5 px-4 border border-zinc-800 bg-zinc-950/40 hover:bg-zinc-800/50 text-zinc-200 font-medium rounded-xl transition-all duration-150 flex items-center justify-center gap-2.5 text-sm active:scale-[0.99] disabled:opacity-50"
          >
            <svg className="w-[16px] h-[16px] shrink-0" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span>Google</span>
          </button>

          {/* Secondary Redirection */}
          <p className="text-center text-zinc-500 text-xs font-medium mt-8">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-zinc-300 hover:text-amber-500 font-semibold transition-colors ml-1 focus:outline-none"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
