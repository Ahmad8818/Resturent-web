import { motion } from 'framer-motion';
import { CreditCard, IndianRupee, CheckCircle2, ShieldCheck, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useReservationStore } from '@/stores/useReservationStore';

interface PaymentSectionProps {
    onConfirm: () => void;
    isSubmitting: boolean;
}

export function PaymentSection({ onConfirm, isSubmitting }: PaymentSectionProps) {
    const { reservationFee, paymentMethod, setPaymentMethod } = useReservationStore();

    return (
        <div className="space-y-8">
            <div className="bg-secondary p-8 rounded-3xl shadow-xl text-gray-200 relative overflow-hidden">
                <div className="relative z-10">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <Wallet className="text-primary" size={24} /> Reservation Summary
                    </h3>

                    <div className="space-y-4 mb-8">
                        <div className="flex justify-between items-center py-2 border-b border-white/10">
                            <span className="text-gray-400">Reservation Type</span>
                            <span className="font-bold">Table Booking</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-white/10">
                            <span className="text-gray-400">Processing Fee</span>
                            <span className="text-primary font-bold">₨0.00</span>
                        </div>
                        <div className="flex justify-between items-center pt-4">
                            <span className="text-lg font-bold">Total Deposit</span>
                            <div className="flex items-center gap-1 text-3xl font-heading text-primary">
                                <IndianRupee size={24} className="mt-1" />
                                {reservationFee}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-gray-400 bg-white/5 p-4 rounded-2xl border border-white/10">
                        <ShieldCheck size={16} className="text-green-400 shrink-0" />
                        <p>Your payment is secure. This deposit will be credited to your final bill at the restaurant.</p>
                    </div>
                </div>

                {/* Decorative background circle */}
                <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-primary/20 rounded-full blur-3xl" />
            </div>

            <div className="space-y-4">
                <h4 className="text-sm font-bold text-gray-500 uppercase tracking-widest pl-2">Select Payment Method</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {(['cod', 'stripe', 'card'] as const).map((method) => (
                        <motion.button
                            key={method}
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.98 }}
                            type="button"
                            onClick={() => setPaymentMethod(method)}
                            className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-3 transition-all ${paymentMethod === method
                                ? 'border-primary bg-primary/5 shadow-md shadow-primary/5'
                                : 'border-gray-100 bg-white hover:border-primary/30'
                                }`}
                        >
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${paymentMethod === method ? 'bg-primary text-secondary' : 'bg-gray-50 text-gray-400'
                                }`}>
                                {method === 'cod' ? <CheckCircle2 size={20} /> : <CreditCard size={20} />}
                            </div>
                            <span className="text-[10px] font-bold uppercase tracking-tight text-secondary text-center">
                                {method === 'cod' ? 'Cash on Arrival' : method === 'stripe' ? 'Stripe Pay' : 'Credit Card'}
                            </span>
                        </motion.button>
                    ))}
                </div>
            </div>

            <Button
                type="button"
                onClick={onConfirm}
                disabled={isSubmitting}
                className="w-full py-8 text-xl rounded-2xl flex items-center justify-center gap-3 shadow-xl transition-all hover:scale-[1.02]"
            >
                {isSubmitting ? (
                    'Processing Payment...'
                ) : (
                    <>
                        <CheckCircle2 size={24} /> Pay & Confirm Reservation
                    </>
                )}
            </Button>
        </div>
    );
}
