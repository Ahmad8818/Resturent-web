import { formatOrderMoney } from '@/utils/formatOrderMoney';
import { quotedUnitPrice } from '@/utils/cartAvailability';
import { useCheckoutQuote } from '@/hooks/useCheckoutQuote';
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

// Food images mapping (reusing paths)
import f1 from '@/assets/f1.png';
import f2 from '@/assets/f2.png';
import f3 from '@/assets/f3.png';
import f4 from '@/assets/f4.png';
import f5 from '@/assets/f5.png';
import f6 from '@/assets/f6.png';
import f7 from '@/assets/f7.png';
import f8 from '@/assets/f8.png';
import f9 from '@/assets/f9.png';

const foodImages: Record<string, string> = {
    'f1.png': f1, 'f2.png': f2, 'f3.png': f3,
    'f4.png': f4, 'f5.png': f5, 'f6.png': f6,
    'f7.png': f7, 'f8.png': f8, 'f9.png': f9,
};

interface CartDrawerProps {
    isOpen: boolean;
    onClose: () => void;
}

export function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
    const { items, updateQuantity, removeItem, calculatePricing } = useCart();
    const pricing = calculatePricing();
    const { data: quote } = useCheckoutQuote(isOpen);
    const drawerRef = useRef<HTMLDivElement>(null);
    const overlayRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();

    const handleGoToCheckout = () => {
        onClose();
        navigate('/checkout');
    };

    useEffect(() => {
        const drawer = drawerRef.current;
        const overlay = overlayRef.current;

        if (isOpen) {
            document.body.style.overflow = 'hidden';
            gsap.to(overlay, { opacity: 1, display: 'block', duration: 0.3 });
            gsap.to(drawer, { x: 0, duration: 0.5, ease: 'power3.out' });
        } else {
            document.body.style.overflow = 'unset';
            gsap.to(drawer, { x: '100%', duration: 0.5, ease: 'power3.in' });
            gsap.to(overlay, { opacity: 0, display: 'none', duration: 0.3 });
        }
    }, [isOpen]);

    return (
        <>
            <div
                ref={overlayRef}
                className="fixed inset-0 bg-black/60 z-[60] hidden opacity-0"
                onClick={onClose}
            />

            <div
                ref={drawerRef}
                className="fixed top-0 right-0 h-full w-full sm:w-[500px] bg-white z-[70] shadow-2xl flex flex-col translate-x-full"
            >
                <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-secondary text-white">
                    <div className="flex items-center gap-3">
                        <ShoppingBag className="text-primary" />
                        <span className="text-xl font-heading">Your Order</span>
                        <span className="bg-primary text-secondary text-xs font-bold px-2 py-1 rounded-full">
                            {items.length} Items
                        </span>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-white/10 rounded-full transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-8 space-y-8">
                    {items.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4">
                            <ShoppingBag size={80} strokeWidth={1} />
                            <p className="text-lg">Your cart is empty</p>
                            <Button variant="outline" onClick={onClose}>
                                Explore Menu
                            </Button>
                        </div>
                    ) : (
                        items.map((item) => (
                            <div key={item.id} className="flex gap-6 items-center group">
                                <div className="w-24 h-24 bg-gray-50 rounded-2xl p-2 flex items-center justify-center overflow-hidden border border-gray-100">
                                    <img
                                        src={item.image?.startsWith('http') || item.image?.startsWith('data:') ? item.image : (foodImages[item.image || ''] || foodImages['f1.png'])}
                                        alt={item.name}
                                        className="w-full h-full object-contain"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src = foodImages['f1.png'];
                                        }}
                                    />
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-bold text-secondary text-lg">{item.name}</h4>
                                    {item.isDeal && (
                                        <span className="inline-flex w-fit mt-1 items-center gap-1 rounded-full bg-amber-100 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
                                            Deal
                                        </span>
                                    )}
                                    <p className="text-primary font-bold text-xl">
                                        {quote ? formatOrderMoney((quotedUnitPrice(item, quote.unitPrices) ?? NaN) * item.quantity, quote.currency)
                                            : formatOrderMoney(item.price * item.quantity, 'PKR')}
                                    </p>
                                    <div className="mt-4 flex items-center gap-4">
                                        <div className="flex items-center bg-gray-100 rounded-xl p-1 border border-gray-200">
                                            <button
                                                onClick={() => updateQuantity(item.id, -1)}
                                                className="w-10 h-10 flex items-center justify-center bg-white rounded-lg shadow-sm hover:bg-primary hover:text-white transition-all text-secondary"
                                            >
                                                <Minus size={18} strokeWidth={3} />
                                            </button>
                                            <span className="w-12 text-center font-bold text-xl text-secondary">
                                                {item.quantity}
                                            </span>
                                            <button
                                                onClick={() => updateQuantity(item.id, 1)}
                                                className="w-10 h-10 flex items-center justify-center bg-white rounded-lg shadow-sm hover:bg-primary hover:text-white transition-all text-secondary"
                                            >
                                                <Plus size={18} strokeWidth={3} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => removeItem(item.id)}
                                    className="p-3 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-all opacity-0 group-hover:opacity-100 border border-transparent hover:border-red-100"
                                >
                                    <Trash2 size={20} />
                                </button>
                            </div>
                        ))
                    )}
                </div>

                {items.length > 0 && (
                    <div className="p-6 border-t border-gray-100 bg-gray-50 space-y-4">
                        <div className="space-y-3 pb-4">
                            <div className="flex justify-between text-gray-500 font-medium">
                                <span>Subtotal</span>
                                <span>{formatOrderMoney(quote?.subTotal, quote?.currency)}</span>
                            </div>
                            <div className="flex justify-between text-gray-500 font-medium">
                                <span>Tax</span>
                                <span>{formatOrderMoney(quote?.tax, quote?.currency)}</span>
                            </div>
                            {pricing.discount > 0 && (
                                <div className="flex justify-between text-green-600 font-medium">
                                    <span>Catalog savings (PKR)</span>
                                    <span>-₨{pricing.discount.toFixed(2)}</span>
                                </div>
                            )}
                            <div className="flex justify-between text-gray-500 font-medium">
                                <span>Delivery Fee</span>
                                <span>{quote?.deliveryFee === 0 ? <span className="text-green-500 font-bold">Free</span> : formatOrderMoney(quote?.deliveryFee, quote?.currency)}</span>
                            </div>
                            <div className="flex justify-between text-2xl font-bold text-secondary pt-2 border-t border-gray-100 mt-2">
                                <span>Grand Total</span>
                                <span className="text-primary">{formatOrderMoney(quote?.totalAmount, quote?.currency)}</span>
                            </div>
                        </div>
                        <Button className="w-full py-6 text-xl rounded-2xl shadow-xl shadow-primary/20" size="md" onClick={handleGoToCheckout}>
                            Go to Checkout
                        </Button>
                    </div>
                )}
            </div>
        </>
    );
}
