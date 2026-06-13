import React from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, Clock, MapPin, Package, ArrowRight, RefreshCw, ShoppingBag } from 'lucide-react';
import { useOrderStatus } from '@/hooks/useOrderStatus';
import AnimatedContent from '@/components/common/animated-content';
import { Button } from '@/components/ui/button';
import { useEffect } from 'react';
import { useCartStore } from '@/stores/useCartStore';
import { useLocationStore } from '@/stores/useLocationStore';
/**
 * OrderSuccessPage - Premium success page shown after Stripe Checkout redirect.
 * This page uses auto-polling to verify the payment status from the backend webhook.
 */
const OrderSuccessPage: React.FC = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const orderCode = searchParams.get('orderCode');
    const { clearCart } = useCartStore();
    const { reset: resetLocation } = useLocationStore();

    
    // Use our custom polling hook
    const { status, isPaid, isPolling } = useOrderStatus(orderCode);

useEffect(() => {
    if (isPaid) {
        clearCart();
        resetLocation();
    }
}, [isPaid]);

    if (!orderCode) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-800">Invalid Order Session</h1>
                    <Button onClick={() => navigate('/')} className="mt-4">Return Home</Button>
                </div>
            </div>
        );
    }

    return (
        <div className="pt-32 pb-20 bg-gray-50 min-h-screen">
            <div className="container mx-auto px-6 max-w-2xl">
                <AnimatedContent direction="vertical" className="bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 overflow-hidden">
                    {/* Header Banner */}
                    <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-12 text-center text-white relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-full opacity-10">
                            {/* Decorative pattern */}
                            <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                                <path d="M0 100 L100 0 L100 100 Z" fill="currentColor" />
                            </svg>
                        </div>
                        
                        <div className="relative z-10">
                            <div className="w-20 h-20 bg-white/20 backdrop-blur-xl rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl border border-white/30 animate-bounce">
                                <CheckCircle2 size={40} className="text-white" />
                            </div>
                            <h1 className="text-4xl font-black mb-2 tracking-tight">Payment Successful!</h1>
                            <p className="text-indigo-100 font-medium">Order ID: <span className="text-white">#{orderCode}</span></p>
                        </div>
                    </div>

                    {/* Content Section */}
                    <div className="p-10 text-center">
                        {!isPaid && isPolling ? (
                            <div className="py-8">
                                <div className="flex items-center justify-center gap-3 text-indigo-600 mb-4">
                                    <RefreshCw className="animate-spin" size={24} />
                                    <span className="font-bold text-lg">Finalizing your order...</span>
                                </div>
                                <p className="text-gray-500 max-w-sm mx-auto">
                                    We are waiting for Stripe to confirm your payment. This usually takes a few seconds.
                                </p>
                            </div>
                        ) : isPaid ? (
                            <div className="py-8 animate-in fade-in zoom-in duration-500">
                                <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 px-6 py-2 rounded-full font-bold mb-6 border border-green-100">
                                    <CheckCircle2 size={18} />
                                    <span>Confirmed & Paid</span>
                                </div>
                                <h2 className="text-2xl font-bold text-secondary mb-3">Chef is notified!</h2>
                                <p className="text-gray-600 mb-8 max-w-md mx-auto line-clamp-2">
                                    Your order has been moved to our kitchen. You can track the progress in real-time.
                                </p>
                            </div>
                        ) : (
                             <div className="py-8">
                                <p className="text-amber-600 font-medium mb-4">Verification timeout. Please check your order history.</p>
                             </div>
                        )}

                        {/* Order Steps Status (Miniature) */}
                        <div className="grid grid-cols-4 gap-2 max-w-md mx-auto mb-10">
                            {[
                                { icon: CreditCard, label: 'Payment', active: isPaid },
                                { icon: Package, label: 'Confirmed', active: status === 'CONFIRMED' || isPaid },
                                { icon: Clock, label: 'Preparing', active: status === 'PREPARING' },
                                { icon: MapPin, label: 'Tracking', active: status === 'READY' },
                            ].map((step, i) => (
                                <div key={i} className="flex flex-col items-center">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${step.active ? 'bg-indigo-600 text-white shadow-lg' : 'bg-gray-100 text-gray-400'}`}>
                                        <step.icon size={18} />
                                    </div>
                                    <span className={`text-[10px] font-bold mt-2 uppercase tracking-tighter ${step.active ? 'text-indigo-600' : 'text-gray-400'}`}>{step.label}</span>
                                </div>
                            ))}
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <button
                                onClick={() => navigate(`/track/${orderCode}`)}
                                className="flex items-center justify-center gap-2 bg-secondary text-white px-8 py-4 rounded-2xl hover:bg-secondary/90 transition-all font-bold shadow-lg"
                            >
                                <ArrowRight size={18} />
                                Track Order Status
                            </button>
                            <button
                                onClick={() => navigate('/')}
                                className="flex items-center justify-center gap-2 bg-gray-100 text-secondary px-8 py-4 rounded-2xl hover:bg-gray-200 transition-all font-bold"
                            >
                                <ShoppingBag size={18} />
                                Back to Menu
                            </button>
                        </div>
                    </div>

                    {/* Footer Info */}
                    <div className="bg-gray-50/50 p-6 text-center border-t border-gray-100">
                        <p className="text-gray-400 text-xs">
                            A confirmation email has been sent to your registered address.
                            <br /> Need help? <span className="text-indigo-600 font-medium cursor-pointer">Contact Support</span>
                        </p>
                    </div>
                </AnimatedContent>
            </div>
        </div>
    );
};

// Mock icon for step mapping
const CreditCard = ({ size, className }: any) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <rect width="20" height="14" x="2" y="5" rx="2" />
        <line x1="2" x2="22" y1="10" y2="10" />
    </svg>
);

export default OrderSuccessPage;
