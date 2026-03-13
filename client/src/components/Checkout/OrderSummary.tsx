import { useCartStore } from '@/stores/useCartStore';
import { useLocationStore } from '@/stores/useLocationStore';
import { Button } from '@/components/ui/button';
import { ArrowRight, Info } from 'lucide-react';

interface OrderSummaryProps {
    orderType: 'delivery' | 'dine-in';
    isSubmitting: boolean;
}

export function OrderSummary({ orderType, isSubmitting }: OrderSummaryProps) {
    const { items, calculatePricing } = useCartStore();
    const { distanceKm, deliveryFee } = useLocationStore();

    // Base pricing from cart (might have default delivery fee, we override if it's delivery)
    const basePricing = calculatePricing();

    // Recalculate total with dynamic delivery fee
    const currentDeliveryFee = orderType === 'delivery' ? deliveryFee : 0;
    const finalTotal = basePricing.subtotal + basePricing.tax - basePricing.discount + currentDeliveryFee;

    return (
        <div className="bg-secondary p-8 rounded-3xl shadow-2xl text-white sticky top-32">
            <h3 className="text-2xl font-heading mb-8">Order Summary</h3>

            <div className="space-y-4 mb-8 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                {items.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm py-2 border-b border-white/10">
                        <span className="text-gray-300">{item.name} <span className="text-primary ml-1">x{item.quantity}</span></span>
                        <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                ))}
            </div>

            <div className="space-y-3 pt-4 border-t border-white/20">
                <div className="flex justify-between text-gray-400 text-sm">
                    <span>Subtotal</span>
                    <span>${basePricing.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-400 text-sm">
                    <span>Tax (15%)</span>
                    <span>${basePricing.tax.toFixed(2)}</span>
                </div>

                {orderType === 'delivery' && (
                    <>
                        <div className="flex justify-between text-gray-400 text-sm">
                            <span className="flex items-center gap-1.5">
                                Delivery Fee
                                {distanceKm > 0 && <span className="text-[10px] bg-white/10 px-1.5 rounded-md">({distanceKm.toFixed(1)} km)</span>}
                            </span>
                            <span className={currentDeliveryFee === 0 ? 'text-green-400' : ''}>
                                {currentDeliveryFee === 0 ? 'FREE' : `$${currentDeliveryFee.toFixed(2)}`}
                            </span>
                        </div>
                        {distanceKm > 0 && (
                            <div className="flex items-start gap-2 bg-white/5 p-3 rounded-xl border border-white/10 mt-2">
                                <Info size={14} className="text-primary mt-0.5" />
                                <p className="text-[11px] text-gray-400 leading-tight">
                                    Delivery fee is calculated based on your distance from our kitchen.
                                </p>
                            </div>
                        )}
                    </>
                )}

                {basePricing.discount > 0 && (
                    <div className="flex justify-between text-green-400 text-sm">
                        <span>Discount</span>
                        <span>-${basePricing.discount.toFixed(2)}</span>
                    </div>
                )}

                <div className="flex justify-between text-2xl font-bold pt-6 border-t border-white/10 mt-4">
                    <span>Total</span>
                    <span className="text-primary">${finalTotal.toFixed(2)}</span>
                </div>
            </div>

            <Button
                form="checkout-form"
                disabled={isSubmitting}
                className="w-full mt-10 py-6 text-lg rounded-xl flex items-center justify-center gap-2 group"
            >
                {isSubmitting ? (
                    <div className="flex items-center gap-2">
                        <div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin" />
                        Processing...
                    </div>
                ) : (
                    <>
                        Place Order <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
                    </>
                )}
            </Button>

            <p className="text-[10px] text-gray-500 mt-4 text-center">
                By confirming, you agree to our Terms of Service.
            </p>
        </div>
    );
}
