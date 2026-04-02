import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useCartStore } from '@/stores/useCartStore';
import { useLocationStore } from '@/stores/useLocationStore';
import { OrderType } from '@/types/order';
import { Button } from '@/components/ui/button';
import { Home, Utensils, CreditCard, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import AnimatedContent from '@/components/common/animated-content';
import { useNavigate } from 'react-router-dom';
import api from '@/config/api';
import { useAuth } from '@/hooks/useAuth';
import { DeliveryMap } from '@/components/Map/DeliveryMap';
import { OrderSummary } from '@/components/Checkout/OrderSummary';
import { v4 as uuidv4 } from 'uuid';

const checkoutSchema = z.object({
    type: z.enum(['dine-in', 'delivery']),
    // Delivery fields
    receiverName: z.string().min(2, 'Name is required'),
    phoneNumber: z.string().min(10, 'Valid phone is required'),
    addressNotes: z.string().optional(),
    // Dine-in fields
    tableNumber: z.string().min(1, 'Table number is required').optional(),
    numberOfGuests: z.number().min(1).max(20).optional(),
    couponCode: z.string().optional(),
    paymentMethod: z.enum(['cod', 'stripe', 'bank_transfer'])
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

export function CheckoutPage() {
    const { items, clearCart } = useCartStore();
    const { selectedLocation, address, distanceKm, reset: resetLocation } = useLocationStore();

    const [orderType, setOrderType] = useState<OrderType>('delivery');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();

    const { register, handleSubmit, formState: { errors }, watch, setValue } = useForm<CheckoutFormData>({
        resolver: zodResolver(checkoutSchema),
        defaultValues: {
            type: 'delivery',
            paymentMethod: 'cod',
            numberOfGuests: 1
        }
    });

    // Sync order type with form
    useEffect(() => {
        setValue('type', orderType);
    }, [orderType, setValue]);

    const { isAuthenticated } = useAuth();
    const onSubmit = async (data: CheckoutFormData) => {
        if (!isAuthenticated) {
            toast.error('Please login to continue');
            navigate('/login?redirect=/checkout');
            return;
        }

        if (orderType === 'delivery' && !selectedLocation) {
            toast.error('Please select a delivery location on the map');
            return;
        }

        setIsSubmitting(true);

        // 1. FRONTEND VALIDATION: Enforce strict MongoDB ObjectId formats
        // This prevents the application from making invalid requests to the server
        const isValidObjectId = (id: string) => /^[0-9a-fA-F]{24}$/.test(id);

        for (const item of items) {
            if (!isValidObjectId(String(item.id))) {
                toast.error(`Invalid product ID format for "${item.name}". Only standard menu items can be ordered.`);
                setIsSubmitting(false);
                return;
            }
        }

        const orderId = `ORD-${uuidv4().substring(0, 8).toUpperCase()}`;

        // 2. Map frontend cart to strict backend payload schema
        const orderItems: Array<{ menuItemId: string, quantity: number }> = items.map(item => ({
            menuItemId: String(item.id),
            quantity: item.quantity
        }));

        // Build the order payload for backend (matching createOrderSchema)
        const orderPayload = {
            orderCode: orderId,
            items: orderItems,
            deliveryAddress: {
                street: orderType === 'delivery'
                    ? `${address}${data.addressNotes ? `, ${data.addressNotes}` : ''}`
                    : `Table ${data.tableNumber}${data.numberOfGuests ? ` (${data.numberOfGuests} guests)` : ''}`,
                city: 'N/A',
                state: 'N/A',
                zipCode: '00000'
            },
            paymentMethod: data.paymentMethod === 'cod' ? 'cash_on_delivery' : 'card',
            specialInstructions: `Customer: ${data.receiverName}, Phone: ${data.phoneNumber}${distanceKm ? `, Distance: ${distanceKm}km` : ''}`,
        };

        console.log('[Checkout] Creating order with code:', orderId);
        console.log('[Checkout] Order payload:', orderPayload);

        try {
            // Optimistic success toast
            toast.success('Processing your order...', { id: 'order_status' });

            const response = await api.post('/api/orders', orderPayload);

            console.log('[Checkout] Order created successfully:', response.data);
            toast.success('Order placed successfully!', { id: 'order_status' });

            clearCart();
            resetLocation();
            setIsSubmitting(false);
            navigate(`/track/${orderId}`);
        } catch (error: any) {
            console.error('[Checkout] Order creation failed:', error);
            const errorMessage = error?.response?.data?.message || 'Failed to place order';
            toast.error(errorMessage, { id: 'order_status' });
            setIsSubmitting(false);
        }
    };
    // payment api 

    if (items.length === 0) {
        return (
            <div className="pt-32 pb-20 text-center">
                <h2 className="text-2xl font-bold text-secondary">Your cart is empty</h2>
                <Button className="mt-4" onClick={() => navigate('/')}>Return to Menu</Button>
            </div>
        );
    }

    return (
        <div className="pt-32 pb-20 bg-gray-50 min-h-screen">
            <div className="container mx-auto px-6 max-w-6xl">
                <h1 className="text-4xl font-heading text-secondary mb-12 text-center">Checkout</h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    {/* Left: Forms */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Order Type Toggle */}
                        <div className="bg-white p-2 rounded-2xl shadow-md flex">
                            <button
                                type="button"
                                onClick={() => setOrderType('delivery')}
                                className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-xl transition-all ${orderType === 'delivery' ? 'bg-primary text-secondary font-bold' : 'text-gray-500 hover:bg-gray-50'
                                    }`}
                            >
                                <Home size={20} /> Home Delivery
                            </button>
                            <button
                                type="button"
                                onClick={() => setOrderType('dine-in')}
                                className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-xl transition-all ${orderType === 'dine-in' ? 'bg-primary text-secondary font-bold' : 'text-gray-500 hover:bg-gray-50'
                                    }`}
                            >
                                <Utensils size={20} /> Dine-In (Table)
                            </button>
                        </div>

                        <form id="checkout-form" onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                            {/* Contact Details */}
                            <AnimatedContent direction="vertical" className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100">
                                <h3 className="text-xl font-bold text-secondary mb-6 flex items-center gap-2">
                                    <Info className="text-primary" /> Contact Information
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-500">Full Name</label>
                                        <input {...register('receiverName')} className="w-full text-black p-4 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none" placeholder="John Doe" />
                                        {errors.receiverName && <p className="text-red-500 text-xs">{errors.receiverName.message}</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-500">Phone Number</label>
                                        <input {...register('phoneNumber')} className="w-full text-black p-4 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none" placeholder="+92 300 1234567" />
                                        {errors.phoneNumber && <p className="text-red-500 text-xs">{errors.phoneNumber.message}</p>}
                                    </div>
                                </div>
                            </AnimatedContent>

                            {/* Location Section */}
                            <AnimatedContent delay={0.1} direction="vertical" distance={20} className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100">
                                {orderType === 'delivery' ? (
                                    <div className="space-y-6">
                                        <DeliveryMap />
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-500">Order Notes / Address Details</label>
                                            <textarea
                                                {...register('addressNotes')}
                                                className="w-full p-4 bg-gray-50 text-black border border-gray-100 rounded-xl focus:border-primary focus:outline-none min-h-[100px]"
                                                placeholder="e.g. Near Blue Mosque, 2nd floor, Apartment 4B..."
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-500">Table Number</label>
                                            <input {...register('tableNumber')} className="w-full p-4 bg-gray-50 text-gray-500 border border-gray-100 rounded-xl focus:border-primary focus:outline-none" placeholder="T-01" />
                                            {errors.tableNumber && <p className="text-red-500 text-xs">{errors.tableNumber.message}</p>}
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-500">Guests</label>
                                            <input type="number" {...register('numberOfGuests', { valueAsNumber: true })} className="w-full text-gray-500 p-4 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-500">Coupon Code</label>
                                            <input {...register('couponCode')} className="w-full p-4 bg-gray-50 text-gray-500 border border-gray-100 rounded-xl focus:border-primary focus:outline-none" placeholder="OPTIONAL" />
                                        </div>
                                    </div>
                                )}
                            </AnimatedContent>

                            {/* Payment Selector */}
                            <AnimatedContent delay={0.2} direction="vertical" distance={20} className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100">
                                <h3 className="text-xl font-bold text-secondary mb-6 flex items-center gap-2">
                                    <CreditCard className="text-primary" /> Payment Method
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {(['cod', 'stripe', 'bank_transfer'] as const).map((method) => (
                                        <label
                                            key={method}
                                            className={`cursor-pointer p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${watch('paymentMethod') === method ? 'border-primary bg-primary/5' : 'border-gray-100'
                                                }`}
                                        >
                                            <input type="radio" {...register('paymentMethod')} value={method} className="hidden" />
                                            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${watch('paymentMethod') === method ? 'border-primary' : 'border-gray-200'}`}>
                                                {watch('paymentMethod') === method && <div className="w-3 h-3 bg-primary rounded-full" />}
                                            </div>
                                            <span className="font-bold text-secondary uppercase text-[10px] text-center">
                                                {method === 'cod' ? 'Cash on Delivery' : method === 'stripe' ? 'Card (Stripe)' : 'Bank Transfer'}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </AnimatedContent>
                        </form>
                    </div>

                    {/* Right: Summary */}
                    <div className="lg:col-span-1">
                        <OrderSummary orderType={orderType} isSubmitting={isSubmitting} />
                    </div>
                </div>
            </div>
        </div>
    );
}
