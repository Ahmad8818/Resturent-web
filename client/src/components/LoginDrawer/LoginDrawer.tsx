import React, { useState } from 'react';
import { useCustomer } from '@/hooks/useCustomer';
import { X, Phone, Key, ArrowRight, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

interface LoginDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LoginDrawer: React.FC<LoginDrawerProps> = ({ isOpen, onClose }) => {
  const { setGuestDetails } = useCustomer();

  const [step, setStep] = useState<'options' | 'phone' | 'otp'>('options');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneNumber.length < 8) {
      toast.error('Please enter a valid phone number');
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setStep('otp');
      toast.success('Mock OTP sent! Enter any 6-digit code (e.g. 123456)');
    }, 1000);
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length !== 6) {
      toast.error('Please enter a 6-digit OTP code');
      return;
    }
    setIsLoading(true);
    setTimeout(async () => {
      setIsLoading(false);
      try {
        // Log in using a mock account, or save as verified guest details
        setGuestDetails({
          name: 'Guest Customer',
          phone: phoneNumber
        });
        toast.success('Successfully authenticated!');
        onClose();
      } catch (err) {
        toast.error('Authentication failed');
      }
    }, 1200);
  };

  // const handleGoogleLogin = () => {
  //   setIsLoading(true);
  //   setTimeout(() => {
  //     setIsLoading(false);
  //     setGuestDetails({
  //       name: 'Google User',
  //       phone: '+923000000000',
  //       email: 'user@google.com'
  //     });
  //     toast.success('Authenticated with Google!');
  //     onClose();
  //   }, 1000);
  // };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[10000] bg-black"
          />

          {/* Drawer */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed bottom-0 left-0 right-0 z-[10001] bg-white rounded-t-[32px] shadow-2xl p-6 md:p-10 max-w-md mx-auto border-t border-gray-100"
          >
            {/* Grab handle */}
            <div className="w-12 h-1.5 bg-gray-250 rounded-full mx-auto mb-6" />

            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-heading text-secondary">Sign In</h3>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors text-secondary"
              >
                <X size={20} />
              </button>
            </div>

            <AnimatePresence mode="wait">
              {step === 'options' && (
                <motion.div
                  key="options"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-4"
                >
                  <p className="text-gray-400 text-sm mb-6">
                    Sign in to track orders, save delivery addresses, and reserve tables.
                  </p>

                  <button
                    onClick={() => {
                      onClose();
                      window.location.href = `/signup?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`;
                    }}
                    disabled={isLoading}
                    className="w-full flex items-center justify-center gap-3 p-4 bg-gray-50 border border-gray-150 rounded-2xl hover:bg-gray-100 transition-all font-bold text-secondary text-sm group"
                  >
                    <span>Sign Up</span>
                  </button>

                  <button
                    onClick={() => {
                      onClose();
                      window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`;
                    }}
                    disabled={isLoading}
                    className="w-full flex items-center justify-center gap-3 p-4 bg-secondary text-white rounded-2xl hover:bg-secondary/95 transition-all font-bold text-sm"
                  >
                    <span>Continue with Email</span>
                  </button>

                  <div className="pt-4 text-center">
                    <button
                      onClick={onClose}
                      className="text-xs text-gray-400 hover:text-secondary underline decoration-primary/30"
                    >
                      Browse as Guest
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 'phone' && (
                <motion.form
                  key="phone"
                  onSubmit={handlePhoneSubmit}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
                      Enter Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                      <input
                        type="tel"
                        placeholder="+92 300 1234567"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        required
                        className="w-full p-4 pl-12 bg-gray-50 border border-gray-150 rounded-2xl focus:outline-none focus:border-primary transition-all text-secondary"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full flex items-center justify-center gap-2 p-4 bg-primary text-secondary font-black rounded-2xl hover:bg-primary/95 transition-all"
                  >
                    {isLoading ? 'Sending...' : 'Send OTP Code'}
                    <ArrowRight size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={() => setStep('options')}
                    className="w-full text-center text-xs text-gray-400 hover:text-secondary font-bold pt-2"
                  >
                    Back to options
                  </button>
                </motion.form>
              )}

              {step === 'otp' && (
                <motion.form
                  key="otp"
                  onSubmit={handleOtpSubmit}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-4"
                >
                  <div className="bg-green-50 text-green-700 text-xs p-3.5 rounded-xl border border-green-100 flex items-center gap-2 mb-2">
                    <ShieldCheck size={18} />
                    <span>OTP sent successfully to {phoneNumber}</span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
                      Enter 6-digit Code
                    </label>
                    <div className="relative">
                      <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                      <input
                        type="text"
                        maxLength={6}
                        placeholder="123456"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        required
                        className="w-full p-4 pl-12 tracking-widest font-mono text-center text-lg bg-gray-50 border border-gray-150 rounded-2xl focus:outline-none focus:border-primary transition-all text-secondary"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full flex items-center justify-center p-4 bg-primary text-secondary font-black rounded-2xl hover:bg-primary/95 transition-all"
                  >
                    {isLoading ? 'Verifying...' : 'Verify & Continue'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setStep('phone')}
                    className="w-full text-center text-xs text-gray-400 hover:text-secondary font-bold pt-2"
                  >
                    Resend code or change number
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
