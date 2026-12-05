import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Utensils, ShoppingBag, Truck, Calendar, Sparkles } from 'lucide-react';
import { useOrderTypeStore, OrderType } from '@/stores/useOrderTypeStore';

const options: { id: OrderType; title: string; description: string; icon: typeof Utensils; color: string }[] = [
    {
        id: 'dinein',
        title: 'Dine-In',
        description: 'Enjoy your meal in our restaurant. No login required.',
        icon: Utensils,
        color: 'bg-orange-500'
    },
    {
        id: 'online',
        title: 'Online Order',
        description: 'Delivered straight to your doorstep.',
        icon: Truck,
        color: 'bg-blue-500'
    },
    {
        id: 'takeaway',
        title: 'Takeaway',
        description: 'Pick up your food at your convenience.',
        icon: ShoppingBag,
        color: 'bg-green-500'
    },
    {
        id: 'booking',
        title: 'Book a Table',
        description: 'Reserve a table for a special occasion.',
        icon: Calendar,
        color: 'bg-purple-500'
    }
];

export function OrderTypePopup() {
    const { orderType, setOrderType, isPopupOpen, setPopupOpen } = useOrderTypeStore();
    const navigate = useNavigate();

    const handleSelect = (id: OrderType) => {
        setOrderType(id);
        setPopupOpen(false);
        if (id === 'booking') {
            navigate('/book-table');
        } else {
            // navigate('/#menu'); // Or stay on current page
        }
    };

    // Show popup only if no order type AND user is on home/menu page
    // Don't show popup on other pages like tracking, account, etc.
    useEffect(() => {
        if (!orderType && window.location.pathname === '/') {
            setPopupOpen(true);
        }
    }, [orderType, setPopupOpen]);

    if (!isPopupOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 md:p-6 bg-secondary/80 backdrop-blur-md overflow-y-auto overflow-x-hidden no-scrollbar">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    className="bg-white rounded-[32px] md:rounded-[40px] shadow-2xl max-w-2xl lg:max-w-4xl w-full overflow-hidden relative my-auto"
                >
                    {/* Background decoration */}
                    <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-64 h-64 bg-orange-100 rounded-full blur-3xl pointer-events-none" />

                    <div className="p-6 md:p-12 relative z-10">
                        <div className="text-center mb-8 md:mb-12">
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.2 }}
                                className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-[10px] md:text-xs font-black uppercase tracking-widest mb-4"
                            >
                                <Sparkles size={14} /> Choose Your Experience
                            </motion.div>
                            <h2 className="text-3xl md:text-5xl font-heading text-secondary mb-4 leading-tight">How can we serve you today?</h2>
                            <p className="text-gray-500 text-sm md:text-base max-w-lg mx-auto">Select your preferred dining mode to continue exploring our menu.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                            {options.map((option, index) => {
                                const Icon = option.icon;
                                return (
                                    <motion.button
                                        key={option.id}
                                        initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.3 + index * 0.1 }}
                                        onClick={() => handleSelect(option.id)}
                                        className="group relative flex items-start gap-4 md:gap-6 p-4 md:p-6 rounded-[24px] md:rounded-3xl border-2 border-gray-100 hover:border-primary hover:bg-primary/5 transition-all duration-300 text-left"
                                    >
                                        <div className={`p-3 md:p-4 rounded-xl md:rounded-2xl ${option.color} text-white shadow-lg group-hover:scale-110 transition-transform duration-300 flex-shrink-0`}>
                                            <Icon className="size-6 md:size-7" />
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="text-xl font-bold text-secondary mb-1 group-hover:text-primary transition-colors">{option.title}</h3>
                                            <p className="text-gray-400 text-sm leading-relaxed">{option.description}</p>
                                        </div>

                                        {/* Hover arrow - Hidden on mobile */}
                                        <div className="hidden md:flex absolute right-6 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 group-hover:translate-x-2 transition-all">
                                            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-secondary">
                                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                                    <path d="M5 12h14M12 5l7 7-7 7" />
                                                </svg>
                                            </div>
                                        </div>
                                    </motion.button>
                                );
                            })}
                        </div>

                        {orderType && (
                            <div className="mt-12 text-center">
                                <button
                                    onClick={() => setPopupOpen(false)}
                                    className="text-gray-400 hover:text-secondary text-sm font-bold underline underline-offset-4 decoration-primary/30"
                                >
                                    Dismiss and keep "{options.find(o => o.id === orderType)?.title}"
                                </button>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
