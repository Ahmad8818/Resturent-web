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
import { useAuth } from '@/hooks/useAuth';
import { orderService } from '@/services/order.service';
import { DeliveryMap } from '@/components/Map/DeliveryMap';
import { OrderSummary } from '@/components/Checkout/OrderSummary';
import { ReceiptModal, ReceiptData } from '@/components/common/ReceiptModal';
import { v4 as uuidv4 } from 'uuid';

const checkoutSchema = z.object({
    type: z.enum(['dinein', 'takeaway', 'online']),
    // Contact fields - conditional based on order type
    receiverName: z.string().optional(),
    email: z.string().optional(),
    phoneNumber: z.string().optional(),
    // Delivery/Online fields
    addressNotes: z.string().optional(),
    // Dine-in fields
    tableNumber: z.string().optional(),
    paymentMethod: z.enum(['cod', 'stripe', 'bank_transfer'])
}).refine((data) => {
    // Dine-in: only requires table number
    if (data.type === 'dinein') {
        return !!data.tableNumber;
    }
    // Takeaway & Online: require contact information
    return !!data.receiverName && !!data.email && !!data.phoneNumber;
}, {
    message: "Please fill in required fields for this order type",
    path: ["receiverName"]
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

export function CheckoutPage() {
    const { items, clearCart } = useCartStore();
    const { selectedLocation, address, distanceKm, reset: resetLocation } = useLocationStore();
    const { orderType } = useOrderTypeStore();
    const { isAuthenticated, user } = useAuth();

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showReceipt, setShowReceipt] = useState(false);
    const [receiptData, setReceiptData] = useState<ReceiptData | null>(null);
    const [pendingOrderId, setPendingOrderId] = useState<string | null>(null);
    const navigate = useNavigate();

    // ─── ORDER TYPE REQUIREMENTS ───
    // 1. DINE-IN: Table number + Payment method | NO Authentication Required
    // 2. TAKEAWAY: Name + Email + Phone + Payment | Authentication REQUIRED
    // 3. ONLINE (DELIVERY): All fields + Map location + Payment | Authentication REQUIRED
    // 4. BOOKING (Book a Table): Handled separately on /book-table page | Authentication REQUIRED

    const isAuthRequiredOrderType = orderType === 'takeaway' || orderType === 'online';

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

    // ─── PRE-FILL USER DATA FOR AUTHENTICATED ORDERS ───
    // For takeaway and online orders, authenticate users must have their data auto-populated
    useEffect(() => {
        if (isAuthenticated && user && isAuthRequiredOrderType) {
            // Pre-fill form with user data
            setValue('receiverName', user.name || '');
            setValue('email', user.email || '');
            setValue('phoneNumber', user.phone || '');
        }
    }, [isAuthenticated, user, isAuthRequiredOrderType, setValue]);

    const onSubmit = async (data: CheckoutFormData) => {
        // ─── AUTHENTICATION GATE ───
        // TAKEAWAY & ONLINE orders require authentication FIRST
        // DINE-IN orders bypass authentication (guest checkout allowed)

        // Check authentication based on FORM DATA type (not store)
        const requiresAuth = data.type === 'takeaway' || data.type === 'online';

        if (requiresAuth && !isAuthenticated) {
            toast.error('Please login to continue with this order type');
            navigate(`/login?redirect=/checkout`);
            return;
        }

        // Location validation: Only for ONLINE orders
        if (data.type === 'online' && !selectedLocation) {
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

        // ─── 2. BUILD ORDER PAYLOAD BY ORDER TYPE ───
        // Each order type has specific field requirements for backend
        const orderItems: Array<{ menuItemId: string, quantity: number }> = items.map(item => ({
            menuItemId: String(item.id),
            quantity: item.quantity
        }));

        const orderPayload: any = {
            orderCode: orderId,
            items: orderItems,
            orderType: data.type,
            branchId: '69deb0e9daf0e34859961806', // Main Branch ID
            paymentMethod: data.paymentMethod === 'cod' ? 'COD' : (data.paymentMethod === 'stripe' ? 'STRIPE' : 'BANK'),
        };

        // ─── ADDRESS MAPPING BY ORDER TYPE ───
        if (data.type === 'online') {
            // ONLINE: Full delivery address with notes
            orderPayload.deliveryAddress = {
                street: `${address}${data.addressNotes ? `, ${data.addressNotes}` : ''}`,
                city: 'N/A',
                state: 'N/A',
                zipCode: '00000'
            };
            orderPayload.specialInstructions = `ONLINE DELIVERY${distanceKm ? ` | Distance: ${distanceKm}km` : ''} | Customer: ${data.receiverName}`;
        } else if (data.type === 'takeaway') {
            // TAKEAWAY: Store pickup address
            orderPayload.deliveryAddress = {
                street: 'Takeaway Pickup - Main Branch',
                city: 'N/A',
                state: 'N/A',
                zipCode: '00000'
            };
            orderPayload.specialInstructions = `TAKEAWAY ORDER | Customer: ${data.receiverName}`;
        } else {
            // DINE-IN: Table location
            orderPayload.deliveryAddress = {
                street: `Table ${data.tableNumber}`,
                city: 'N/A',
                state: 'N/A',
                zipCode: '00000'
            };
            orderPayload.specialInstructions = 'DINE-IN ORDER';
        }

        // ─── CUSTOMER INFO BY ORDER TYPE ───
        if (data.type === 'dinein') {
            // DINE-IN: No customer info required (guest checkout)
            orderPayload.tableNumber = data.tableNumber;
            // Note: customer info is NOT set for dine-in orders
        } else if (data.type === 'takeaway' || data.type === 'online') {
            // TAKEAWAY & ONLINE: Customer info from form (user is authenticated)
            // Server expects these at root level, not nested
            orderPayload.customerName = data.receiverName;
            orderPayload.phone = data.phoneNumber;
            orderPayload.email = data.email;
            if (data.type === 'online') {
                // Online orders may have delivery address stored too
            }
        }

        console.log('[Checkout] Creating order with code:', orderId);
        console.log('[Checkout] Order payload:', orderPayload);

        try {
            // Optimistic success toast
            toast.loading('Processing your order...', { id: 'order_status' });

            const response = await orderService.placeOrder(orderPayload);

            if (response.success && response.data.checkoutUrl) {
                toast.success('Redirecting to secure payment...', { id: 'order_status' });
                window.location.href = response.data.checkoutUrl;
                return;
            }

            console.log('[Checkout] Order created successfully:', response.data);
            toast.success('Order placed successfully!', { id: 'order_status' });

            const generatedOrderCode = response.data.order.orderCode;

            // Prepare receipt data
            const pricing = useCartStore.getState().calculatePricing();
            const newReceiptData: ReceiptData = {
                id: generatedOrderCode,
                date: new Date().toLocaleString(),
                type: data.type as any,
                customerName: data.receiverName || user?.name || 'Guest',
                customerPhone: data.phoneNumber || 'N/A',
                customerEmail: data.email || 'N/A',
                items: items.map(i => ({ name: i.name, quantity: i.quantity, price: i.price })),
                subtotal: pricing.subtotal,
                tax: pricing.tax,
                total: pricing.subtotal + pricing.tax, // Order type specific total
                tableNumber: data.tableNumber
            };

            setReceiptData(newReceiptData);
            setPendingOrderId(generatedOrderCode);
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
        // Don't clear order type yet - let it persist while viewing tracking page
        if (pendingOrderId) {
            navigate(`/track/${pendingOrderId}`);
        }
    };
    // payment api 

    // ─── PRE-AUTHENTICATION GATE ───
    // Show auth message for TAKEAWAY & ONLINE before showing the form
    if (isAuthRequiredOrderType && !isAuthenticated) {
        return (
            <div className="pt-32 pb-20 text-center bg-gray-50 min-h-screen">
                <div className="container mx-auto px-6 max-w-2xl">
                    <div className="bg-white p-8 rounded-3xl shadow-lg border border-yellow-200">
                        <div className="mb-6">
                            {orderType === 'takeaway' ? (
                                <ShoppingBag size={64} className="mx-auto text-primary mb-4" />
                            ) : (
                                <Truck size={64} className="mx-auto text-primary mb-4" />
                            )}
                        </div>
                        <h2 className="text-2xl font-bold text-secondary mb-3">
                            {orderType === 'takeaway' ? 'Takeaway Order' : 'Online Delivery Order'}
                        </h2>
                        <p className="text-gray-600 mb-8">
                            {orderType === 'takeaway'
                                ? 'To place a takeaway order, please login to your account first.'
                                : 'To place an online delivery order, please login to your account first.'}
                        </p>
                        <div className="flex flex-col gap-4">
                            <Button
                                className="w-full py-3 bg-primary text-secondary font-bold rounded-xl"
                                onClick={() => navigate(`/login?redirect=/checkout`)}
                            >
                                Login to Continue
                            </Button>
                            <Button
                                variant="outline"
                                className="w-full py-3 border-primary text-primary font-bold rounded-xl"
                                onClick={() => navigate('/')}
                            >
                                Return to Menu
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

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
                            {/* Hidden input to properly track order type in form data */}
                            <input type="hidden" {...register('type')} />

                            {/* ─── CONTACT INFORMATION SECTION ───
                                 REQUIRED FOR: TAKEAWAY & ONLINE orders
                                 HIDDEN FOR: DINE-IN orders (table number only)
                            */}
                            {orderType !== 'dinein' && (
                                <AnimatedContent direction="vertical" className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100">
                                    <h3 className="text-xl font-bold text-secondary mb-2 flex items-center gap-2">
                                        <Info className="text-primary" /> Contact Information
                                    </h3>
                                    <p className="text-sm text-gray-600 mb-6">
                                        {orderType === 'takeaway'
                                            ? '(Required for Takeaway pickup and order confirmation)'
                                            : '(Required for delivery and contact purposes)'}
                                    </p>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-500">Full Name *</label>
                                            <input {...register('receiverName')} className="w-full text-black p-4 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none" placeholder="John Doe" />
                                            {errors.receiverName && <p className="text-red-500 text-xs">{errors.receiverName.message}</p>}
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-500">Email Address * <span className="text-xs text-gray-400">(Not editable)</span></label>
                                            <input
                                                {...register('email')}
                                                disabled
                                                className="w-full text-black p-4 bg-gray-100 border border-gray-200 rounded-xl cursor-not-allowed opacity-75"
                                                placeholder="john@example.com"
                                            />
                                            {errors.email && <p className="text-red-500 text-xs">{errors.email.message}</p>}
                                        </div>
                                        <div className="space-y-2 md:col-span-2">
                                            <label className="text-sm font-bold text-gray-500">Phone Number *</label>
                                            <input {...register('phoneNumber')} className="w-full text-black p-4 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:outline-none" placeholder="+92 300 1234567" />
                                            {errors.phoneNumber && <p className="text-red-500 text-xs">{errors.phoneNumber.message}</p>}
                                        </div>
                                    </div>
                                </AnimatedContent>
                            )}

                            {/* ─── ORDER TYPE SPECIFIC SECTION ───
                                 ONLINE: Delivery map + Address Notes
                                 TAKEAWAY: Pickup information
                                 DINE-IN: Table number selection
                            */}
                            <AnimatedContent delay={0.1} direction="vertical" distance={20} className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100">
                                {orderType === 'online' ? (
                                    <div className="space-y-6">
                                        <h3 className="text-xl font-bold text-secondary mb-2 flex items-center gap-2">
                                            <MapPin className="text-primary" /> Delivery Location *
                                        </h3>
                                        <p className="text-sm text-gray-600">Please select your delivery address on the map</p>
                                        <DeliveryMap />
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-500">Order Notes / Address Details</label>
                                            <textarea
                                                {...register('addressNotes')}
                                                className="w-full p-4 bg-gray-50 text-black border border-gray-100 rounded-xl focus:border-primary focus:outline-none min-h-[100px]"
                                                placeholder="e.g. Near Blue Mosque, 2nd floor, ring the bell at gate... "
                                            />
                                        </div>
                                    </div>
                                ) : orderType === 'takeaway' ? (
                                    <div className="text-center py-8">
                                        <ShoppingBag size={56} className="mx-auto text-primary mb-4" />
                                        <h3 className="text-xl font-bold text-secondary mb-2">Self Pickup</h3>
                                        <p className="text-gray-600">Your order will be ready for pickup at our main branch.<br /> <span className="text-sm font-semibold">Expected time: 30-45 minutes from order placement</span></p>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        <h3 className="text-xl font-bold text-secondary mb-2 flex items-center gap-2">
                                            <Utensils className="text-primary" /> Table Details
                                        </h3>
                                        <p className="text-sm text-gray-600">Enter your table number (or ask staff if unsure)</p>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-500">Table Number *</label>
                                            <input {...register('tableNumber')} className="w-full p-4 bg-gray-50 text-black border border-gray-100 rounded-xl focus:border-primary focus:outline-none" placeholder="e.g. T-01, T-02, or A-1" />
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
