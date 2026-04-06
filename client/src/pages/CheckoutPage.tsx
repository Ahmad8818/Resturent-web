import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useCartStore } from '@/stores/useCartStore';
import { useLocationStore } from '@/stores/useLocationStore';
import { useOrderTypeStore } from '@/stores/useOrderTypeStore';
import { Button } from '@/components/ui/button';
import { Truck, Utensils, CreditCard, Info, MapPin, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';
import AnimatedContent from '@/components/common/animated-content';
import { useNavigate } from 'react-router-dom';
import api from '@/config/api';
import { useAuth } from '@/hooks/useAuth';
import { DeliveryMap } from '@/components/Map/DeliveryMap';
import { OrderSummary } from '@/components/Checkout/OrderSummary';
import { ReceiptModal, ReceiptData } from '@/components/common/ReceiptModal';
import { v4 as uuidv4 } from 'uuid';

const checkoutSchema = z.object({
    type: z.enum(['dinein', 'takeaway', 'online']),
    // Contact fields
    receiverName: z.string().min(2, 'Name is required'),
    email: z.string().email('Valid email is required'),
    phoneNumber: z.string().min(10, 'Valid phone is required'),
    // Delivery/Online fields
    addressNotes: z.string().optional(),
    // Dine-in fields
    tableNumber: z.string().optional(),
    paymentMethod: z.enum(['cod', 'stripe', 'bank_transfer'])
}).refine((data) => {
    if (data.type === 'dinein' && !data.tableNumber) return false;
    return true;
}, {
    message: "Table number is required for Dine-in",
    path: ["tableNumber"]
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

export function CheckoutPage() {
    const { items, clearCart } = useCartStore();
    const { selectedLocation, address, distanceKm, reset: resetLocation } = useLocationStore();
    const { orderType, clearOrderType } = useOrderTypeStore();

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showReceipt, setShowReceipt] = useState(false);
    const [receiptData, setReceiptData] = useState<ReceiptData | null>(null);
    const [pendingOrderId, setPendingOrderId] = useState<string | null>(null);
    const navigate = useNavigate();

    const { register, handleSubmit, formState: { errors }, watch, setValue } = useForm<CheckoutFormData>({
        resolver: zodResolver(checkoutSchema),
        defaultValues: {
            type: (orderType as any) || 'online',
            paymentMethod: 'cod',
            receiverName: '',
            email: '',
            phoneNumber: ''
        }
    });

    // Handle redirection if orderType is booking
    useEffect(() => {
        if (orderType === 'booking') {
            navigate('/book-table');
        }
    }, [orderType, navigate]);

    // Sync order type with form
    useEffect(() => {
        if (orderType && orderType !== 'booking') {
            setValue('type', orderType as any);
        }
    }, [orderType, setValue]);

    const { isAuthenticated, user } = useAuth();
    const onSubmit = async (data: CheckoutFormData) => {
        // Dine-in bypasses authentication
        if (orderType !== 'dinein' && !isAuthenticated) {
            toast.error('Please login to continue');
            navigate('/login?redirect=/checkout');
            return;
        }

        if (orderType === 'online' && !selectedLocation) {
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

        // Build the order payload for backend
        const orderPayload = {
            orderCode: orderId,
            items: orderItems,
            type: orderType,
            deliveryAddress: {
                street: orderType === 'online'
                    ? `${address}${data.addressNotes ? `, ${data.addressNotes}` : ''}`
                    : orderType === 'dinein' 
                        ? `Table ${data.tableNumber}`
                        : 'Takeaway Pickup',
                city: 'N/A',
                state: 'N/A',
                zipCode: '00000'
            },
            paymentMethod: data.paymentMethod === 'cod' ? 'cash_on_delivery' : 'card',
            customerInfo: {
                name: data.receiverName,
                email: data.email,
                phone: data.phoneNumber
            },
            specialInstructions: `${orderType?.toUpperCase()} Order${distanceKm ? `, Distance: ${distanceKm}km` : ''}`,
        };

        console.log('[Checkout] Creating order with code:', orderId);
        console.log('[Checkout] Order payload:', orderPayload);

        try {
            // Optimistic success toast
            toast.success('Processing your order...', { id: 'order_status' });

            const response = await api.post('/api/orders', orderPayload);

            console.log('[Checkout] Order created successfully:', response.data);
            toast.success('Order placed successfully!', { id: 'order_status' });

            // Prepare receipt data
            const pricing = useCartStore.getState().calculatePricing();
            const newReceiptData: ReceiptData = {
                id: orderId,
                date: new Date().toLocaleString(),
                type: orderType as any,
                customerName: data.receiverName || user?.name || 'Guest',
                customerPhone: data.phoneNumber,
                customerEmail: data.email,
                items: items.map(i => ({ name: i.name, quantity: i.quantity, price: i.price })),
                subtotal: pricing.subtotal,
                tax: pricing.tax,
                total: pricing.subtotal + pricing.tax, // Order type specific total
                tableNumber: data.tableNumber
            };

            setReceiptData(newReceiptData);
            setPendingOrderId(orderId);
            setShowReceipt(true);
            
            // Note: Navigation and cleanup will happen when the modal is closed
            setIsSubmitting(false);
        } catch (error: any) {
            console.error('[Checkout] Order creation failed:', error);
            const errorMessage = error?.response?.data?.message || 'Failed to place order';
            toast.error(errorMessage, { id: 'order_status' });
            setIsSubmitting(false);
        }
    };

    const handleReceiptClose = () => {
        setShowReceipt(false);
        clearCart();
        resetLocation();
        clearOrderType();
        if (pendingOrderId) {
            navigate(`/track/${pendingOrderId}`);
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
                        {/* Status Banner */}
                        <div className="bg-primary/10 border border-primary/20 p-6 rounded-3xl flex items-center gap-4">
                            <div className="p-3 bg-primary rounded-2xl text-secondary shadow-lg">
                                {orderType === 'dinein' ? <Utensils /> : orderType === 'online' ? <Truck /> : <ShoppingBag />}
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-secondary uppercase tracking-tight">
                                    Current Mode: {orderType === 'dinein' ? 'Dine-In' : orderType === 'online' ? 'Online Delivery' : 'Takeaway'}
                                </h3>
                                <p className="text-xs text-gray-500">You can change this in the navigation bar.</p>
                            </div>
                        </div>

                        <form id="checkout-form" onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                            {/* Contact Details (Hidden for Dine-in if we only want Table #, but user mentioned receipt info) */}
                            {orderType !== 'dinein' && (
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
                                            <label className="text-sm font-bold text-gray-500">Email Address</label>
                                            <input {...register('email')} className="w-full text-black p-4 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none" placeholder="john@example.com" />
                                            {errors.email && <p className="text-red-500 text-xs">{errors.email.message}</p>}
                                        </div>
                                        <div className="space-y-2 md:col-span-2">
                                            <label className="text-sm font-bold text-gray-500">Phone Number</label>
                                            <input { ...register('phoneNumber') } className="w-full text-black p-4 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none" placeholder="+92 300 1234567" />
                                            {errors.phoneNumber && <p className="text-red-500 text-xs">{errors.phoneNumber.message}</p>}
                                        </div>
                                    </div>
                                </AnimatedContent>
                            )}

                            {/* Location Section / Dine-in Section */}
                            <AnimatedContent delay={0.1} direction="vertical" distance={20} className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100">
                                {orderType === 'online' ? (
                                    <div className="space-y-6">
                                        <h3 className="text-xl font-bold text-secondary mb-2 flex items-center gap-2">
                                            <MapPin className="text-primary" /> Delivery Location
                                        </h3>
                                        <DeliveryMap />
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-500">Order Notes / Address Details</label>
                                            <textarea
                                                {...register('addressNotes')}
                                                className="w-full p-4 bg-gray-50 text-black border border-gray-100 rounded-xl focus:border-primary focus:outline-none min-h-[100px]"
                                                placeholder="e.g. Near Blue Mosque, 2nd floor... "
                                            />
                                        </div>
                                    </div>
                                ) : orderType === 'takeaway' ? (
                                    <div className="text-center py-6">
                                        <ShoppingBag size={48} className="mx-auto text-primary mb-4" />
                                        <h3 className="text-xl font-bold text-secondary mb-2">Self Pickup</h3>
                                        <p className="text-gray-500">Your order will be ready for pickup at our main branch.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                         <h3 className="text-xl font-bold text-secondary mb-2 flex items-center gap-2">
                                            <Utensils className="text-primary" /> Table Details
                                        </h3>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-500">Table Number</label>
                                            <input {...register('tableNumber')} className="w-full p-4 bg-gray-50 text-black border border-gray-100 rounded-xl focus:border-primary focus:outline-none" placeholder="e.g. T-01" />
                                            {errors.tableNumber && <p className="text-red-500 text-xs">{errors.tableNumber.message}</p>}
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
                        <OrderSummary orderType={orderType as any} isSubmitting={isSubmitting} />
                    </div>
                </div>
            </div>
            
            <ReceiptModal 
                isOpen={showReceipt} 
                onClose={handleReceiptClose} 
                data={receiptData} 
            />
        </div>
    );
}
