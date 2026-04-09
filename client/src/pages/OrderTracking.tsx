import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { orderStatusPoller } from '@/services/orderStatusPoller';
import { OrderStatus } from '@/types/order';
import { CheckCircle2, Package, Truck, Utensils, Clock, ChevronLeft, RefreshCw, Receipt } from 'lucide-react';
import AnimatedContent from '@/components/common/animated-content';
import { ReceiptModal, ReceiptData } from '@/components/common/ReceiptModal';
import { getOrderById } from '@/config/api';
import { useOrderTypeStore } from '@/stores/useOrderTypeStore';

const statusSteps: { status: OrderStatus; label: string; icon: any }[] = [
    { status: 'accepted', label: 'Accepted', icon: CheckCircle2 },
    { status: 'preparing', label: 'Preparing', icon: Utensils },
    { status: 'ready', label: 'Ready', icon: Package },
    { status: 'out_for_delivery', label: 'On the Way', icon: Truck },
    { status: 'delivered', label: 'Delivered', icon: CheckCircle2 },
];

export function OrderTracking() {
    const { id } = useParams<{ id: string }>();
    const [status, setStatus] = useState<OrderStatus>('pending');
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [showReceipt, setShowReceipt] = useState(false);
    const [receiptData, setReceiptData] = useState<ReceiptData | null>(null);
    const navigate = useNavigate();
    const { clearOrderType, setPopupOpen } = useOrderTypeStore();

    useEffect(() => {
        if (id) {
            // Start polling for order status updates
            orderStatusPoller.startPolling(id, (newStatus) => {
                console.log('Order status updated:', newStatus);
                setStatus(newStatus);
            });

            // Fetch full order data for the receipt
            const fetchOrderDetails = async () => {
                try {
                    const response = await getOrderById(id);
                    if (response.data.success && response.data.data) {
                        const order = response.data.data;
                        
                        // Map backend order to ReceiptData
                        const mappedData: ReceiptData = {
                            id: order.orderCode || id,
                            date: new Date(order.createdAt).toLocaleString(),
                            type: order.type,
                            customerName: order.customerInfo?.name || 'Guest',
                            customerPhone: order.customerInfo?.phone || 'N/A',
                            customerEmail: order.customerInfo?.email,
                            items: order.items?.map((item: any) => ({
                                name: item.menuItemId?.name || 'Item',
                                quantity: item.quantity,
                                price: item.menuItemId?.price || 0
                            })),
                            subtotal: order.totalAmount / 1.15, // Simple reverse tax calculation
                            tax: (order.totalAmount / 1.15) * 0.15,
                            total: order.totalAmount,
                            tableNumber: order.deliveryAddress?.street?.includes('Table') 
                                ? order.deliveryAddress.street.replace('Table ', '') 
                                : undefined
                        };
                        setReceiptData(mappedData);
                    }
                } catch (error) {
                    console.error('[OrderTracking] Failed to fetch order details:', error);
                }
            };

            fetchOrderDetails();
        }

        return () => {
            // Stop polling when component unmounts to prevent memory leaks
            orderStatusPoller.stopPolling();
        };
    }, [id]);

    useEffect(() => {
        if (status === 'delivered') {
            const timer = setTimeout(() => {
                // Clear order type and show popup on home page
                clearOrderType();
                setPopupOpen(true);
                navigate('/');
            }, 3000); // 3 seconds delay
            return () => clearTimeout(timer);
        }
    }, [status, navigate, clearOrderType, setPopupOpen]);

    const handleManualRefresh = async () => {
        setIsRefreshing(true);
        await orderStatusPoller.manualRefresh();
        // Artificial delay for smooth UI feedback
        setTimeout(() => setIsRefreshing(false), 800);
    };

    const currentStep = statusSteps.findIndex((s) => s.status === status);

    return (
        <div className="pt-32 pb-20 bg-gray-50 min-h-screen">
            <div className="container mx-auto px-6 max-w-4xl">
                <div className="flex items-center gap-4 mb-8">
                    <button
                        onClick={() => navigate('/order-status')}
                        className="flex items-center gap-2 text-gray-500 hover:text-primary transition-colors"
                    >
                        <ChevronLeft size={20} /> Back to Orders
                    </button>
                    <span className="text-gray-300">|</span>
                    <button
                        onClick={() => navigate('/')}
                        className="flex items-center gap-2 text-gray-500 hover:text-primary transition-colors"
                    >
                        <ChevronLeft size={20} /> Home
                    </button>
                </div>

                <AnimatedContent direction="vertical" className="bg-white p-10 rounded-3xl shadow-xl border border-gray-100 text-center">
                    <Clock className="mx-auto text-primary mb-6" size={48} />
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-12 border-b border-gray-100 pb-8">
                        <div className="text-left">
                            <h1 className="text-3xl font-heading text-secondary mb-1">Track Your Order</h1>
                            <p className="text-gray-400 uppercase tracking-widest text-[10px] font-black">Order ID: #{id}</p>
                        </div>
                        <button
                            onClick={handleManualRefresh}
                            disabled={isRefreshing}
                            className={`flex items-center gap-2 bg-primary/10 hover:bg-primary/20 text-secondary px-5 py-2.5 rounded-2xl text-xs font-bold transition-all ${isRefreshing ? 'opacity-50' : ''}`}
                        >
                            <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
                            {isRefreshing ? 'Refreshing...' : 'Refresh Status'}
                        </button>
                    </div>

                    <div className="relative flex justify-between items-start max-w-2xl mx-auto">
                        {/* Progress Line */}
                        <div className="absolute top-7 left-0 w-full h-1 bg-gray-100 -z-10" />
                        <div
                            className="absolute top-7 left-0 h-1 bg-primary transition-all duration-500 -z-10"
                            style={{ width: `${currentStep >= 0 && currentStep < statusSteps.length ? (currentStep / (statusSteps.length - 1)) * 100 : 0}%` }}
                        />

                        {statusSteps.map((step, index) => {
                            const Icon = step.icon;
                            const isCompleted = index <= currentStep;
                            const isActive = index === currentStep;

                            return (
                                <div key={step.status} className="flex flex-col items-center flex-1">
                                    <div className={`w-14 h-14 rounded-full flex items-center justify-center border-4 transition-all duration-500 ${isCompleted ? 'bg-primary border-primary text-secondary scale-110 shadow-lg shadow-primary/20' : 'bg-white border-gray-100 text-gray-300'
                                        }`}>
                                        <Icon size={24} />
                                    </div>
                                    <span className={`mt-4 text-xs font-bold uppercase tracking-tighter ${isCompleted ? 'text-secondary' : 'text-gray-400'
                                        } ${isActive ? 'text-primary' : ''}`}>
                                        {step.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>

                    <div className="mt-16 flex flex-col md:flex-row gap-4 items-center justify-center pt-8 border-t border-gray-50">
                        <div className="flex-1 p-6 bg-primary/5 rounded-2xl border border-primary/10 w-full">
                            <p className="text-secondary font-medium">
                                {status === 'pending' && 'We are processing your order...'}
                                {status === 'accepted' && 'Your order has been confirmed!'}
                                {status === 'preparing' && 'Our chefs are working their magic...'}
                                {status === 'ready' && 'Your order is ready for pickup/delivery!'}
                                {status === 'out_for_delivery' && 'Your food is on its way to you!'}
                                {status === 'delivered' && 'Enjoy your meal! Bonus points if you leave a review.'}
                                {status === 'cancelled' && 'This order has been cancelled.'}
                            </p>
                        </div>
                        
                        {receiptData && (
                            <button
                                onClick={() => setShowReceipt(true)}
                                className="flex items-center justify-center gap-2 bg-secondary text-white w-full md:w-auto px-8 py-5 rounded-2xl hover:bg-secondary/90 transition-all font-bold shadow-lg"
                            >
                                <Receipt size={18} /> View Receipt
                            </button>
                        )}
                    </div>
                </AnimatedContent>

                <ReceiptModal 
                    isOpen={showReceipt} 
                    onClose={() => setShowReceipt(false)} 
                    data={receiptData} 
                />
            </div>
        </div>
    );
}
