import { apiErrorMessage } from '@/utils/apiErrorMessage';
// import React, { useState, ChangeEvent, FormEvent } from 'react';
// import { useNavigate, Link, useSearchParams } from 'react-router-dom';
// import { useAuth } from '../hooks/useAuth';
// import FormField from '../components/common/FormField';
// import Alert from '../components/ui/Alert';
// import { signInWithPopup } from 'firebase/auth';
// import { auth, googleProvider } from '../config/firebase';

// interface LoginFormData {
//   email: string;
//   password: string;
// }

// const LoginPage: React.FC = () => {
//   const navigate = useNavigate();
//   const [searchParams] = useSearchParams();
//   const redirect = searchParams.get('redirect') || '/';
//   const { login, googleLogin } = useAuth();
//   const [formData, setFormData] = useState<LoginFormData>({
//     email: '',
//     password: '',
//   });
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState('');
//   const [showPassword, setShowPassword] = useState(false);

//   const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleSubmit = async (e: FormEvent) => {
//     e.preventDefault();
//     setError('');
//     setIsLoading(true);

//     try {
//       // Validate inputs
//       if (!formData.email || !formData.password) {
//         setError('Please fill in all fields');
//         setIsLoading(false);
//         return;
//       }

//       // Email validation
//       const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//       if (!emailRegex.test(formData.email)) {
//         setError('Please enter a valid email address');
//         setIsLoading(false);
//         return;
//       }

//       await login(formData.email, formData.password);
//       navigate(redirect);
//     } catch (err: any) {
//       setError(err.response?.data?.message || 'Login failed. Please try again.');
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const handleGoogleLogin = async () => {
//     setError('');
//     setIsLoading(true);
//     try {
//       const result = await signInWithPopup(auth, googleProvider);
//       const idToken = await result.user.getIdToken();
//       await googleLogin(idToken);
//       navigate(redirect);
//     } catch (err: any) {
//       console.error('Google login error:', err);
//       setError(err.message || 'Google login failed.');
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-[#0B0F19] via-[#0F1628] to-[#1a1f3a] flex items-center justify-center p-4">
//       {/* Animated background elements */}
//       <div className="absolute inset-0 overflow-hidden">
//         <div className="absolute -top-40 -right-40 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl animate-pulse" />
//         <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
//       </div>

//       <div className="w-full max-w-md relative z-10">
//         {/* Glass card */}
//         <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 shadow-2xl">
//           {/* Header */}
//           <div className="mb-8">
//             <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
//               Welcome Back
//             </h1>
//             <p className="text-gray-400 text-sm mt-2">
//               Sign in to your account to continue
//             </p>
//           </div>

//           {/* Alert */}
//           {error && <Alert type="error" message={error} className="mb-6" />}

//           {/* Form */}
//           <form onSubmit={handleSubmit} className="space-y-4">
//             {/* Email Field */}
//             <FormField
//               label="Email Address"
//               name="email"
//               type="email"
//               value={formData.email}
//               onChange={handleChange}
//               placeholder="you@example.com"
//               required
//             />

//             {/* Password Field */}
//             <FormField
//               label="Password"
//               name="password"
//               type={showPassword ? 'text' : 'password'}
//               value={formData.password}
//               onChange={handleChange}
//               placeholder="••••••••"
//               required
//               icon={
//                 <button
//                   type="button"
//                   onClick={() => setShowPassword(!showPassword)}
//                   className="text-gray-400 hover:text-gray-300 transition"
//                 >
//                   {showPassword ? (
//                     <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
//                     </svg>
//                   ) : (
//                     <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-4.803m5.596-3.856a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0z" />
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
//                     </svg>
//                   )}
//                 </button>
//               }
//             />

//             {/* Remember & Forgot */}
//             <div className="flex justify-between items-center text-sm">
//               <label className="flex items-center gap-2 cursor-pointer">
//                 <input type="checkbox" className="rounded accent-indigo-500" />
//                 <span className="text-gray-400 hover:text-gray-300">Remember me</span>
//               </label>
//               <Link
//                 to="/forgot-password"
//                 className="text-indigo-400 hover:text-indigo-300 transition"
//               >
//                 Forgot password?
//               </Link>
//             </div>

//             {/* Submit Button */}
//             <button
//               type="submit"
//               disabled={isLoading}
//               className="w-full mt-6 py-3 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition duration-200 transform hover:scale-105"
//             >
//               {isLoading ? 'Signing in...' : 'Sign In'}
//             </button>
//           </form>

//           {/* Divider */}
//           <div className="relative my-6">
//             <div className="absolute inset-0 flex items-center">
//               <div className="w-full border-t border-white/20" />
//             </div>
//             <div className="relative flex justify-center text-sm">
//               <span className="px-2 bg-[#0B0F19] text-gray-400">Or continue with</span>
//             </div>
//           </div>

//           {/* Google Login */}
//           <button
//             type="button"
//             onClick={handleGoogleLogin}
//             className="w-full py-3 px-4 border border-white/20 rounded-lg hover:bg-white/5 transition duration-200 flex items-center justify-center gap-2 text-gray-300"
//           >
//             <svg className="w-5 h-5" viewBox="0 0 24 24">
//               <path
//                 fill="currentColor"
//                 d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
//               />
//               <path
//                 fill="currentColor"
//                 d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
//               />
//               <path
//                 fill="currentColor"
//                 d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
//               />
//               <path
//                 fill="currentColor"
//                 d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
//               />
//             </svg>
//             Google
//           </button>

//           {/* Sign Up Link */}
//           <p className="text-center text-gray-400 text-sm mt-6">
//             Don't have an account?{' '}
//             <Link
//               to="/signup"
//               className="text-indigo-400 hover:text-indigo-300 font-semibold transition"
//             >
//               Sign up
//             </Link>
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default LoginPage;


// import React, { useState, ChangeEvent, FormEvent } from 'react';
// import { useNavigate, Link, useSearchParams } from 'react-router-dom';
// import { useAuth } from '../hooks/useAuth';
// import FormField from '../components/common/FormField';
// import Alert from '../components/ui/Alert';
// import { signInWithPopup } from 'firebase/auth';
// import { auth, googleProvider } from '../config/firebase';

// interface LoginFormData {
//   email: string;
//   password: string;
// }

// const LoginPage: React.FC = () => {
//   const navigate = useNavigate();
//   const [searchParams] = useSearchParams();
//   const redirect = searchParams.get('redirect') || '/';
//   const { login, googleLogin } = useAuth();
//   const [formData, setFormData] = useState<LoginFormData>({
//     email: '',
//     password: '',
//   });
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState('');
//   const [showPassword, setShowPassword] = useState(false);

//   const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleSubmit = async (e: FormEvent) => {
//     e.preventDefault();
//     setError('');
//     setIsLoading(true);

//     try {
//       if (!formData.email || !formData.password) {
//         setError('Please fill in all fields');
//         setIsLoading(false);
//         return;
//       }

//       const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//       if (!emailRegex.test(formData.email)) {
//         setError('Please enter a valid email address');
//         setIsLoading(false);
//         return;
//       }

//       await login(formData.email, formData.password);
//       navigate(redirect);
//     } catch (err: any) {
//       setError(err.response?.data?.message || 'Login failed. Please try again.');
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const handleGoogleLogin = async () => {
//     setError('');
//     setIsLoading(true);
//     try {
//       const result = await signInWithPopup(auth, googleProvider);
//       const idToken = await result.user.getIdToken();
//       await googleLogin(idToken);
//       navigate(redirect);
//     } catch (err: any) {
//       console.error('Google login error:', err);
//       setError(err.message || 'Google login failed.');
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-black flex items-center justify-center p-4 relative overflow-hidden font-sans selection:bg-amber-500/30 selection:text-amber-200">
      
//       {/* High-End Ambient Backlight (Soft Amber Glow) */}
//       <div className="absolute inset-0 pointer-events-none overflow-hidden">
//         <div className="absolute -top-[30%] left-[50%] -translate-x-1/2 w-[600px] h-[400px] bg-amber-500/[0.07] rounded-full blur-[120px]" />
//       </div>

//       <div className="w-full max-w-[420px] relative z-10">
        
//         {/* Premium Dark Panel */}
//         <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-8 sm:p-10 shadow-[0_32px_64px_-15px_rgba(0,0,0,0.9)] backdrop-blur-md relative before:absolute before:inset-0 before:rounded-2xl before:border before:border-white/[0.02] before:pointer-events-none">
          
//           {/* Header Block */}
//           <div className="mb-8">
//             <h1 className="text-2xl font-semibold text-white tracking-tight">
//               Welcome back
//             </h1>
//             <p className="text-zinc-400 text-sm mt-1.5 font-medium">
//               Sign in to manage your account
//             </p>
//           </div>

//           {/* Dynamic Error Alert Wrapper */}
//           {error && (
//             <div className="mb-6 animate-[fadeIn_0.15s_ease-out]">
//               <Alert type="error" message={error} />
//             </div>
//           )}

//           {/* Core Login Form */}
//           <form onSubmit={handleSubmit} className="space-y-5">
//             <div>
//               <FormField
//                 label="Email Address"
//                 name="email"
//                 type="email"
//                 value={formData.email}
//                 onChange={handleChange}
//                 placeholder="name@example.com"
//                 required
//                 className="w-full bg-zinc-950/80 border-zinc-800 text-white placeholder:text-zinc-600 focus:border-amber-500/60 focus:ring-amber-500/10 transition-all duration-200 rounded-xl text-sm"
//               />
//             </div>

//             <div className="relative">
//               <FormField
//                 label="Password"
//                 name="password"
//                 type={showPassword ? 'text' : 'password'}
//                 value={formData.password}
//                 onChange={handleChange}
//                 placeholder="••••••••"
//                 required
//                 className="w-full bg-zinc-950/80 border-zinc-800 text-white placeholder:text-zinc-600 focus:border-amber-500/60 focus:ring-amber-500/10 transition-all duration-200 rounded-xl text-sm"
//                 icon={
//                   <button
//                     type="button"
//                     onClick={() => setShowPassword(!showPassword)}
//                     className="text-zinc-500 hover:text-zinc-300 transition-colors focus:outline-none p-1"
//                     tabIndex={-1}
//                   >
//                     {showPassword ? (
//                       <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
//                         <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.822 7.822L21 21m-2.228-2.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
//                       </svg>
//                     ) : (
//                       <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
//                         <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
//                         <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
//                       </svg>
//                     )}
//                   </button>
//                 }
//               />
//             </div>

//             {/* Remember Options & Password Reset Link */}
//             <div className="flex justify-between items-center pt-0.5">
//               <label className="flex items-center gap-2 cursor-pointer group select-none">
//                 <input 
//                   type="checkbox" 
//                   className="w-4 h-4 rounded bg-zinc-950 border-zinc-800 text-amber-500 focus:ring-0 focus:ring-offset-0 accent-amber-500 transition-colors" 
//                 />
//                 <span className="text-zinc-400 group-hover:text-zinc-300 transition-colors text-xs font-medium">Remember me</span>
//               </label>
//               <Link
//                 to="/forgot-password"
//                 className="text-zinc-400 hover:text-amber-500 text-xs font-medium transition-colors focus:outline-none"
//               >
//                 Forgot password?
//               </Link>
//             </div>

//             {/* Accent Primary Action Button */}
//             <button
//               type="submit"
//               disabled={isLoading}
//               className="w-full mt-2 py-3 px-4 bg-amber-500 hover:bg-amber-400 active:bg-amber-600 disabled:opacity-50 disabled:hover:bg-amber-500 disabled:cursor-not-allowed text-black font-semibold rounded-xl transition-all duration-150 shadow-lg shadow-amber-500/5 text-sm flex items-center justify-center gap-2"
//             >
//               {isLoading ? (
//                 <>
//                   <svg className="animate-spin h-4 w-4 text-black" fill="none" viewBox="0 0 24 24">
//                     <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
//                     <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
//                   </svg>
//                   <span>Signing in...</span>
//                 </>
//               ) : (
//                 'Sign In'
//               )}
//             </button>
//           </form>

//           {/* Solid Modular Section Divider Line */}
//           <div className="relative my-6.5">
//             <div className="absolute inset-0 flex items-center">
//               <div className="w-full border-t border-zinc-800/60" />
//             </div>
//             <div className="relative flex justify-center text-[10px] font-semibold uppercase tracking-widest">
//               <span className="px-3 bg-[#131316] text-zinc-500 rounded-full">Or continue with</span>
//             </div>
//           </div>

//           {/* Social Provider Identity Button */}
//           <button
//             type="button"
//             onClick={handleGoogleLogin}
//             disabled={isLoading}
//             className="w-full py-2.5 px-4 border border-zinc-800 bg-zinc-950/40 hover:bg-zinc-800/50 text-zinc-200 font-medium rounded-xl transition-all duration-150 flex items-center justify-center gap-2.5 text-sm active:scale-[0.99] disabled:opacity-50"
//           >
//             <svg className="w-[16px] h-[16px] shrink-0" viewBox="0 0 24 24">
//               <path
//                 fill="currentColor"
//                 d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
//               />
//               <path
//                 fill="currentColor"
//                 d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
//               />
//               <path
//                 fill="currentColor"
//                 d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
//               />
//               <path
//                 fill="currentColor"
//                 d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
//               />
//             </svg>
//             <span>Google</span>
//           </button>

//           {/* Secondary Routing Redirection Action */}
//           <p className="text-center text-zinc-500 text-xs font-medium mt-8">
//             Don't have an account?{' '}
//             <Link
//               to="/signup"
//               className="text-zinc-300 hover:text-amber-500 font-semibold transition-colors ml-1 focus:outline-none"
//             >
//               Sign up
//             </Link>
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default LoginPage;


import React, { useState, ChangeEvent, FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import FormField from '../components/common/FormField';
import Alert from '../components/ui/Alert';
import { signInWithPopup } from '@firebase/auth';
import { auth, googleProvider } from '../config/firebase';

interface LoginFormData {
  email: string;
  password: string;
}

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';
  const { login, googleLogin } = useAuth();
  const [googleChallenge, setGoogleChallenge] = useState<{ idToken: string; email: string } | null>(null);
  const [googleCode, setGoogleCode] = useState('');
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (!formData.email || !formData.password) {
        setError('Please fill in all fields');
        setIsLoading(false);
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        setError('Please enter a valid email address');
        setIsLoading(false);
        return;
      }

      await login(formData.email, formData.password);
      navigate(redirect);
    } catch (err) {
      setError(apiErrorMessage(err, 'Login failed. Please try again.'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async (event: FormEvent) => {
    event.preventDefault();
    if (!auth) return;
    let identity = googleChallenge;
    setError('');
    setIsLoading(true);
    try {
      if (!identity) {
        const { user } = await signInWithPopup(auth, googleProvider);
        identity = { idToken: await user.getIdToken(), email: user.email ?? 'your email' };
      }
      await googleLogin(identity.idToken, googleChallenge ? googleCode : undefined);
      navigate(redirect);
    } catch (err) {
      if (isAxiosError(err) && err.response?.data?.code === 'GOOGLE_LINK_CODE_REQUIRED') {
        setGoogleChallenge(identity);
      } else {
        setError(apiErrorMessage(err, 'Google login failed.'));
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    /* Premium Amber-Tinted Dark Gradient Canvas */
    <div className="min-h-screen bg-gradient-to-br from-black via-[#0d0a04] to-zinc-900 flex items-center justify-center p-4 relative overflow-hidden font-sans selection:bg-amber-500/30 selection:text-amber-200">
      
      {/* High-End Ambient Backlight (Soft Amber Glow) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[30%] left-[50%] -translate-x-1/2 w-[600px] h-[400px] bg-amber-500/[0.09] rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[400px] h-[400px] bg-zinc-800/[0.1] rounded-full blur-[100px]" />
      </div>

      <div className="w-full max-w-[420px] relative z-10">
        
        {/* Premium Dark Panel */}
        <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-8 sm:p-10 shadow-[0_32px_64px_-15px_rgba(0,0,0,0.9)] backdrop-blur-md relative before:absolute before:inset-0 before:rounded-2xl before:border before:border-white/[0.02] before:pointer-events-none">
          
          {/* Header Block */}
          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-white tracking-tight">
              Welcome back
            </h1>
            <p className="text-zinc-400 text-sm mt-1.5 font-medium">
              Sign in to manage your account
            </p>
          </div>

          {/* Dynamic Error Alert Wrapper */}
          {error && (
            <div className="mb-6 animate-[fadeIn_0.15s_ease-out]">
              <Alert type="error" message={error} />
            </div>
          )}

          {/* Core Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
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
            </div>

            {/* Remember Options & Password Reset Link */}
            <div className="flex justify-between items-center pt-0.5">
              <label className="flex items-center gap-2 cursor-pointer group select-none">
                <input 
                  type="checkbox" 
                  className="w-4 h-4 rounded bg-zinc-950 border-zinc-800 text-amber-500 focus:ring-0 focus:ring-offset-0 accent-amber-500 transition-colors" 
                />
                <span className="text-zinc-400 group-hover:text-zinc-300 transition-colors text-xs font-medium">Remember me</span>
              </label>
              <Link
                to="/forgot-password"
                state={{ email: formData.email.trim() }}
                className="text-zinc-400 hover:text-amber-500 text-xs font-medium transition-colors focus:outline-none"
              >
                Forgot password?
              </Link>
            </div>

            {/* Accent Primary Action Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3 px-4 bg-amber-500 hover:bg-amber-400 active:bg-amber-600 disabled:opacity-50 disabled:hover:bg-amber-500 disabled:cursor-not-allowed text-black font-semibold rounded-xl transition-all duration-150 shadow-lg shadow-amber-500/5 text-sm flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-black" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Signing in...</span>
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {auth && <>
          <div className="relative my-6.5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-zinc-800/60" />
            </div>
            <div className="relative flex justify-center text-[10px] font-semibold uppercase tracking-widest">
              <span className="px-3 bg-[#131316] text-zinc-500 rounded-full">Or continue with</span>
            </div>
          </div>

          {/* Social Provider Identity Button */}
          <form onSubmit={handleGoogleLogin}>
          {googleChallenge && <label className="block mb-3 text-sm text-zinc-200">
            Enter the 6-digit code sent to {googleChallenge.email}
            <input aria-label="Google sign-in code" autoComplete="one-time-code" inputMode="numeric"
              pattern="[0-9]{6}" maxLength={6} required autoFocus value={googleCode}
              onChange={event => setGoogleCode(event.target.value)}
              className="mt-2 w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2" />
          </label>}
          <button
            type="submit"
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
            <span>{googleChallenge ? 'Verify and sign in' : 'Google'}</span>
          </button>
          {googleChallenge && <button type="button" disabled={isLoading} className="mt-2 text-xs text-zinc-300"
            onClick={() => { setGoogleChallenge(null); setGoogleCode(''); setError(''); }}>
            Start Google sign-in again
          </button>}
          </form>
          </>}

          {/* Secondary Routing Redirection Action */}
          <p className="text-center text-zinc-500 text-xs font-medium mt-8">
            Don't have an account?{' '}
            <Link
              to="/signup"
              className="text-zinc-300 hover:text-amber-500 font-semibold transition-colors ml-1 focus:outline-none"
            >
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
