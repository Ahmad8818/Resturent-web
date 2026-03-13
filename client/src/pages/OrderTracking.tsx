import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { orderStatusPoller } from '@/services/orderStatusPoller';
import { OrderStatus } from '@/types/order';
import { CheckCircle2, Package, Truck, Utensils, Clock, ChevronLeft } from 'lucide-react';
import AnimatedContent from '@/components/common/animated-content';

const statusSteps: { status: OrderStatus; label: string; icon: any }[] = [
    { status: 'confirmed', label: 'Confirmed', icon: CheckCircle2 },
    { status: 'preparing', label: 'Preparing', icon: Utensils },
    { status: 'ready', label: 'Ready', icon: Package },
    { status: 'out-for-delivery', label: 'On the Way', icon: Truck },
    { status: 'delivered', label: 'Delivered', icon: CheckCircle2 },
];

export function OrderTracking() {
    const { id } = useParams<{ id: string }>();
    const [status, setStatus] = useState<OrderStatus>('pending');
    const navigate = useNavigate();

    useEffect(() => {
        if (id) {
            // Start polling for order status updates
            orderStatusPoller.startPolling(id, (newStatus) => {
                console.log('Order status updated:', newStatus);
                setStatus(newStatus);
            });
        }

        return () => {
            // Stop polling when component unmounts to prevent memory leaks
            orderStatusPoller.stopPolling();
        };
    }, [id]);

    const currentStep = statusSteps.findIndex((s) => s.status === status);

    return (
        <div className="pt-32 pb-20 bg-gray-50 min-h-screen">
            <div className="container mx-auto px-6 max-w-4xl">
                <button
                    onClick={() => navigate('/')}
                    className="flex items-center gap-2 text-gray-500 hover:text-primary transition-colors mb-8"
                >
                    <ChevronLeft size={20} /> Back to Home
                </button>

                <AnimatedContent direction="vertical" className="bg-white p-10 rounded-3xl shadow-xl border border-gray-100 text-center">
                    <Clock className="mx-auto text-primary mb-6" size={48} />
                    <h1 className="text-3xl font-heading text-secondary mb-2">Track Your Order</h1>
                    <p className="text-gray-500 mb-12 uppercase tracking-widest text-sm font-bold">Order ID: {id}</p>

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

                    <div className="mt-16 p-6 bg-primary/5 rounded-2xl border border-primary/10">
                        <p className="text-secondary font-medium">
                            {status === 'pending' && 'We are processing your order...'}
                            {status === 'confirmed' && 'Your order has been confirmed!'}
                            {status === 'preparing' && 'Our chefs are working their magic...'}
                            {status === 'ready' && 'Your order is ready for pickup/delivery!'}
                            {status === 'out-for-delivery' && 'Your food is on its way to you!'}
                            {status === 'delivered' && 'Enjoy your meal! Bonus points if you leave a review.'}
                            {status === 'cancelled' && 'This order has been cancelled.'}
                        </p>
                    </div>
                </AnimatedContent>
            </div>
        </div>
    );
}
