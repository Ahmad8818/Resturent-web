import React from 'react';
import { useNavigate } from 'react-router-dom';
import { XCircle, ArrowLeft, RefreshCw, ShoppingCart } from 'lucide-react';

const PaymentCancelPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-950 via-gray-900 to-black text-white px-4">
      <div className="max-w-md w-full text-center bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute -top-20 -left-20 w-40 h-40 bg-red-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-orange-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Cancel Icon and Visual Header */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="absolute inset-0 bg-red-500/20 rounded-full blur-xl animate-pulse"></div>
            <div className="relative bg-red-500/10 text-red-500 border border-red-500/30 rounded-full p-5 flex items-center justify-center shadow-lg shadow-red-950/50">
              <XCircle className="w-16 h-16 stroke-[1.5]" />
            </div>
          </div>
        </div>

        {/* Message */}
        <h1 className="text-3xl font-extrabold tracking-tight mb-3 bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
          Payment Cancelled
        </h1>
        <p className="text-gray-400 text-sm leading-relaxed mb-8">
          Your transaction was cancelled and no charges were made. If you faced any issues during the checkout process, please try again or choose a different payment method.
        </p>

        {/* Buttons / Action items */}
        <div className="space-y-3">
          <button
            onClick={() => navigate('/checkout')}
            className="w-full py-3.5 px-6 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 active:from-red-700 active:to-red-600 rounded-2xl font-semibold text-sm transition-all duration-300 shadow-lg shadow-red-950/30 flex items-center justify-center gap-2 hover:scale-[1.01]"
          >
            <RefreshCw className="w-4 h-4 animate-spin-reverse" />
            Retry Checkout
          </button>

          <button
            onClick={() => navigate('/')}
            className="w-full py-3.5 px-6 bg-white/5 hover:bg-white/10 active:bg-white/15 border border-white/10 hover:border-white/20 rounded-2xl font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2 hover:scale-[1.01]"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>
        </div>

        {/* Additional helpful note */}
        <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-center gap-2 text-xs text-gray-500">
          <ShoppingCart className="w-4 h-4 text-red-500/60" />
          <span>Your cart remains saved in your session.</span>
        </div>
      </div>
    </div>
  );
};

export default PaymentCancelPage;
