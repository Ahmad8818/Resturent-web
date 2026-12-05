import { apiErrorMessage } from '@/utils/apiErrorMessage';
import React, { useState } from 'react';
import { CreditCard, Loader2 } from 'lucide-react';
import { orderService, OrderPayload } from '@/services/order.service';
import { useAuth } from '@/hooks/useAuth';
import toast from 'react-hot-toast';

interface StripeCheckoutButtonProps {
    orderData: OrderPayload;
    disabled?: boolean;
    className?: string;
}

/**
 * StripeCheckoutButton - Production-ready checkout button.
 * Orchestrates API call and redirects to Stripe Hosted Checkout.
 */
const StripeCheckoutButton: React.FC<StripeCheckoutButtonProps> = ({ 
    orderData, 
    disabled = false,
    className = "" 
}) => {
    const { user } = useAuth();
    const [isLoading, setIsLoading] = useState(false);

    const handleCheckout = async () => {
        if (isLoading || disabled) return;

        setIsLoading(true);
        const toastId = toast.loading('Preparing checkout...');

        try {
            // 1. Send order to backend
            const response = await orderService.placeOrder({
                ...orderData,
                paymentMethod: 'STRIPE'
            }, user?._id ?? 'guest');

            if (response.success && response.data.checkoutUrl) {
                toast.success('Redirecting to secure payment...', { id: toastId });
                
                // 2. Redirect to Stripe Hosted Checkout
                window.location.href = response.data.checkoutUrl;
            } else {
                throw new Error(response.message || 'Failed to initialize checkout session');
            }
        } catch (error) {
            console.error('[StripeCheckout] Error:', error);
            const message = apiErrorMessage(error, 'Something went wrong');
            toast.error(message, { id: toastId });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <button
            onClick={handleCheckout}
            disabled={isLoading || disabled}
            className={`
                group relative flex items-center justify-center gap-3 w-full py-4 px-6 
                bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 
                text-white font-bold rounded-2xl transition-all duration-300 shadow-xl 
                hover:shadow-indigo-500/25 disabled:opacity-50 disabled:cursor-not-allowed
                ${className}
            `}
        >
            {isLoading ? (
                <>
                    <Loader2 className="animate-spin" size={20} />
                    <span>Processing...</span>
                </>
            ) : (
                <>
                    <CreditCard className="group-hover:scale-110 transition-transform" size={20} />
                    <span>Pay with Card (Stripe)</span>
                </>
            )}
            
            {/* Glossy Overlay */}
            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl pointer-events-none" />
        </button>
    );
};

export default StripeCheckoutButton;
