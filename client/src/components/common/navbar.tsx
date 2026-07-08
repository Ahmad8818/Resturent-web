import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import {
    ShoppingCart, X, ChevronRight,
    User, Package, LogOut, ChevronDown, Settings,
    Utensils, Truck, ShoppingBag, Calendar,
    MenuIcon, Navigation, MapPin
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import AnimatedContent from '@/components/common/animated-content';
import { useCartStore } from '@/stores/useCartStore';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import { useOrderTypeStore } from '@/stores/useOrderTypeStore';
import { useQuery } from '@tanstack/react-query';
import api from '@/config/api';
import { useBranch } from '@/hooks/useBranch';

const navLinks = [
    { name: 'Menu', href: '/menu' },
    { name: 'Deals', href: '/deal' },
    { name: 'About', href: '/about' },
];

const typeIcons: Record<string, any> = {
    dinein: Utensils,
    online: Truck,
    tailwind: ShoppingBag,
    takeaway: ShoppingBag,
    booking: Calendar,
};

const typeLabels: Record<string, string> = {
    dinein: 'Dine-In',
    online: 'Delivery',
    takeaway: 'Takeaway',
    booking: 'Booking',
};

const mobileNavLinks = [
    { name: 'Menu', href: '/menu' },
    { name: 'Deals', href: '/deal' },
    { name: 'About', href: '/about' },
    { name: 'Order Status', href: '/order-status', authRequired: true },
];

export function Navbar({ onChangeBranch }: { onChangeBranch?: () => void }) {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const { items, toggleCart, isCartOpen } = useCartStore();
    const { user, isAuthenticated, logout } = useAuth();
    const { orderType, setPopupOpen } = useOrderTypeStore();
    const { selectedBranch } = useBranch();
    const cartCount = items.length;
    const navigate = useNavigate();
    const location = useLocation();
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Fetch undelivered orders
    const { data: orders = [] } = useQuery({
        queryKey: ['undeliveredOrders', user?._id],
        queryFn: async () => {
            const response = await api.get<{ success: boolean; data: any[] }>(
                `/api/orders/my-orders?limit=100`
            );
            return Array.isArray(response.data.data) ? response.data.data : [];
        },
        enabled: !!user && isAuthenticated,
        refetchInterval: 60000, 
    });

    const undeliveredCount = orders.filter(
        order => order.orderStatus &&
            !['delivered', 'cancelled'].includes(order.orderStatus)
    ).length;

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        document.body.style.overflow = isMobileMenuOpen ? 'hidden' : 'unset';
        return () => { document.body.style.overflow = 'unset'; };
    }, [isMobileMenuOpen]);

    useEffect(() => {
        setIsMobileMenuOpen(false);
        setIsDropdownOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleMobileCartClick = () => {
        setIsMobileMenuOpen(false);
        if (!isCartOpen) toggleCart();
    };

    const handleLogout = async () => {
        setIsDropdownOpen(false);
        setIsMobileMenuOpen(false);
        await logout();
        navigate('/');
    };

    const avatarSrc = user?.avatar?.url || `https://avatar.vercel.sh/${user?.email ?? 'user'}`;

    return (
        <nav
            className={cn(
                'fixed top-0 left-0 right-0 z-[60] transition-all duration-300 px-4 md:px-6 py-3 md:py-4',
                isScrolled 
                    ? 'bg-zinc-950/90 backdrop-blur-md shadow-lg border-b border-white/5' 
                    : 'bg-amber-100/90 backdrop-blur-sm shadow-sm border-b border-zinc-200/50'
            )}
        >
            <AnimatedContent direction="vertical" distance={-50} className="max-w-7xl mx-auto flex items-center justify-between">
                
                {/* Logo */}
                <Link to="/" className={cn(
                    "text-2xl md:text-3xl font-heading hover:text-primary transition-colors z-50 relative",
                    isScrolled ? "text-white" : "text-zinc-900"
                )}>
                    Dinora
                </Link>

                {/* Desktop Navigation Links */}
                <div className="hidden lg:flex items-center space-x-8 ">
                    {navLinks.map((link) => (
                        <a
                            key={link.name}
                            href={link.href}
                            className={cn(
                                "transition-colors uppercase tracking-widest text-sm font-semibold",
                                isScrolled ? "text-white hover:text-primary" : "text-zinc-700 hover:text-primary"
                            )}
                        >
                            {link.name}
                        </a>
                    ))}
                </div>

                {/* Navbar Actions - Desktop Only (Hidden on Mobile/Tablet to prevent layout breaking) */}
                <div className="hidden lg:flex items-center space-x-4">
                    {/* Branch Selector */}
                    <div className={cn(
                        "flex items-center gap-2 border px-4 py-2 rounded-full transition-all",
                        isScrolled ? "bg-white/10 border-white/10 text-white" : "bg-zinc-100 border-zinc-200 text-zinc-800"
                    )}>
                        <MapPin size={14} className="text-primary" />
                        <span className="text-[10px] font-black uppercase tracking-wider">
                            {selectedBranch ? selectedBranch.name : 'Select Branch'}
                        </span>
                        <button
                            onClick={onChangeBranch}
                            className={cn(
                                "text-[9px] font-black text-primary hover:underline uppercase pl-1.5 border-l",
                                isScrolled ? "border-white/15" : "border-zinc-300"
                            )}
                        >
                            Change
                        </button>
                    </div>

                    {/* Order Mode Button */}
                    <button
                        onClick={() => setPopupOpen(true)}
                        className="flex items-center gap-2 bg-primary/10 hover:bg-primary/20 border border-primary/20 px-4 py-2 rounded-full transition-all"
                    >
                        {orderType ? (
                            <>
                                {React.createElement(typeIcons[orderType as string] || Settings, { size: 16, className: "text-primary" })}
                                <span className={cn(
                                    "text-[10px] font-black uppercase tracking-wider",
                                    isScrolled ? "text-white" : "text-zinc-800"
                                )}>
                                    {typeLabels[orderType as string] || 'Select Mode'}
                                </span>
                            </>
                        ) : (
                            <span className={cn(
                                "text-[10px] font-black uppercase tracking-wider",
                                isScrolled ? "text-white" : "text-zinc-800"
                            )}>Select Mode</span>
                        )}
                    </button>
                </div>

                {/* Desktop Global Action Controls & Authentication */}
                <div className="hidden lg:flex items-center space-x-6">
                    {isAuthenticated && user && (
                        <button
                            onClick={() => navigate('/order-status')}
                            className={cn(
                                "transition-colors relative",
                                isScrolled ? "text-white hover:text-primary" : "text-zinc-700 hover:text-primary"
                            )}
                        >
                            <Navigation size={20} />
                            <AnimatePresence>
                                {undeliveredCount > 0 && (
                                    <motion.span
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        exit={{ scale: 0 }}
                                        className="absolute -top-2 -right-2 bg-primary text-secondary text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center shadow-[0_0_10px_rgba(255,165,0,0.5)]"
                                    >
                                        {undeliveredCount}
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </button>
                    )}
                    
                    <button
                        onClick={toggleCart}
                        className={cn(
                            "transition-colors relative",
                            isScrolled ? "text-white hover:text-primary" : "text-zinc-700 hover:text-primary"
                        )}
                    >
                        <ShoppingCart size={20} />
                        <AnimatePresence>
                            {cartCount > 0 && (
                                <motion.span
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    exit={{ scale: 0 }}
                                    className="absolute -top-2 -right-2 bg-primary text-secondary text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center shadow-[0_0_10px_rgba(255,165,0,0.5)]"
                                >
                                    {cartCount}
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </button>

                    {isAuthenticated && user ? (
                        <div className="relative" ref={dropdownRef}>
                            <button
                                onClick={() => setIsDropdownOpen((v) => !v)}
                                className={cn(
                                    "flex items-center gap-2 border px-3 py-1.5 rounded-full transition-all group",
                                    isScrolled ? "bg-white/10 hover:bg-white/15 border-white/20" : "bg-zinc-100 hover:bg-zinc-200 border-zinc-200"
                                )}
                            >
                                <img src={avatarSrc} alt={user.name} className="w-7 h-7 rounded-full object-cover border border-white/30" />
                                <span className={cn(
                                    "text-xs font-bold uppercase tracking-wide",
                                    isScrolled ? "text-white" : "text-zinc-800"
                                )}>
                                    {(user.name ?? '').split(' ')[0] || 'User'}
                                </span>
                                <ChevronDown size={14} className={cn('text-gray-400 transition-transform', isDropdownOpen && 'rotate-180')} />
                            </button>

                            <AnimatePresence>
                                {isDropdownOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.95, y: -8 }}
                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95, y: -8 }}
                                        transition={{ duration: 0.15, ease: 'easeOut' }}
                                        className="absolute right-0 mt-3 w-52 bg-zinc-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-[80]"
                                    >
                                        <div className="px-4 py-3 border-b border-white/10">
                                            <p className="text-white font-semibold text-sm truncate">{user.name}</p>
                                            <p className="text-gray-500 text-xs truncate">{user.email}</p>
                                        </div>
                                        <div className="p-1.5 space-y-0.5">
                                            <button onClick={() => { setIsDropdownOpen(false); navigate('/account'); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition-all text-sm font-medium">
                                                <User size={16} className="text-orange-400" /> My Account
                                            </button>
                                            <button onClick={() => { setIsDropdownOpen(false); navigate('/order-status'); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition-all text-sm font-medium">
                                                <Package size={16} className="text-orange-400" /> Order Status
                                            </button>
                                            <div className="my-1 border-t border-white/10" />
                                            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all text-sm font-medium">
                                                <LogOut size={16} /> Logout
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <div className="flex items-center gap-3">
                            <Button variant="ghost" size="sm" onClick={() => navigate('/login')}
                                className={cn("text-sm font-semibold transition-colors", isScrolled ? "text-white hover:text-primary" : "text-zinc-700 hover:text-primary")}>
                                Login
                            </Button>
                            <Button variant="primary" size="sm" onClick={() => navigate('/signup')}>
                                Sign Up
                            </Button>
                        </div>
                    )}
                </div>

                {/* Clean Mobile Right Section (Icons Only) */}
                <div className="flex lg:hidden items-center space-x-4 z-[70] relative">
                    <button
                        onClick={handleMobileCartClick}
                        className={cn(
                            "transition-colors relative flex items-center justify-center p-2 rounded-full active:scale-95",
                            isScrolled ? "text-white" : "text-zinc-800"
                        )}
                    >
                        <ShoppingCart size={22} />
                        <AnimatePresence>
                            {cartCount > 0 && (
                                <motion.span
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    exit={{ scale: 0 }}
                                    className="absolute top-0 right-0 bg-primary text-secondary text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center border border-zinc-950"
                                >
                                    {cartCount}
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </button>

                    <button
                        className={cn(
                            "transition-colors p-2 rounded-full active:scale-95",
                            isScrolled ? "text-white" : "text-zinc-800"
                        )}
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        <motion.div
                            initial={false}
                            animate={{ rotate: isMobileMenuOpen ? 90 : 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            {isMobileMenuOpen ? <X size={24} /> : <MenuIcon size={24} />}
                        </motion.div>
                    </button>
                </div>
            </AnimatedContent>

            {/* Mobile Menu Drawer */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: '100dvh' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.4, ease: [0.04, 0.62, 0.23, 0.98] }}
                        className="lg:hidden fixed top-0 left-0 w-full bg-zinc-950/98 backdrop-blur-3xl border-t border-white/5 shadow-2xl z-[50] overflow-hidden flex flex-col pt-16"
                    >
                        <div className="flex justify-end px-6 mb-4">
                            <button
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="p-2 text-gray-400 hover:text-white rounded-full transition-all active:scale-95 flex items-center gap-1.5 border border-white/5 bg-white/5"
                            >
                                <span className="text-xs font-medium px-1">Close</span>
                                <X size={16} />
                            </button>
                        </div>

                        <div className="flex-1 flex flex-col p-6 space-y-3 overflow-y-auto w-full max-w-md mx-auto relative z-10">
                            
                            {/* Branch & Order Type Containers inside mobile menu wrapper */}
                            <div className="grid grid-cols-1 gap-2.5 p-3 bg-white/5 border border-white/10 rounded-2xl mb-4">
                                {/* Branch Selector */}
                                <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/5">
                                    <div className="flex items-center gap-2">
                                        <MapPin size={16} className="text-primary" />
                                        <span className="text-xs text-white font-medium uppercase tracking-wider">
                                            {selectedBranch ? selectedBranch.name : 'Select Branch'}
                                        </span>
                                    </div>
                                    <button onClick={() => { setIsMobileMenuOpen(false); onChangeBranch?.(); }} className="text-xs font-bold text-primary hover:underline uppercase">
                                        Change
                                    </button>
                                </div>

                                {/* Order Mode Selector */}
                                <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/5">
                                    <div className="flex items-center gap-2">
                                        {React.createElement(typeIcons[orderType as string] || Settings, { size: 16, className: "text-primary" })}
                                        <span className="text-xs text-white font-medium uppercase tracking-wider">
                                            {typeLabels[orderType as string] || 'Select Mode'}
                                        </span>
                                    </div>
                                    <button onClick={() => { setIsMobileMenuOpen(false); setPopupOpen(true); }} className="text-xs font-bold text-primary hover:underline uppercase">
                                        Configure
                                    </button>
                                </div>
                            </div>

                            {/* Mobile Core Navigation Links */}
                            {mobileNavLinks
                                .filter(link => !link.authRequired || (isAuthenticated && user))
                                .map((link, idx) => (
                                    <motion.div
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.1 + idx * 0.05, duration: 0.3 }}
                                        key={link.name}
                                    >
                                        <a
                                            href={link.href}
                                            className="flex items-center justify-between py-3.5 text-gray-200 hover:text-primary text-lg font-medium border-b border-white/5 px-2 rounded-xl transition-all active:bg-white/5"
                                        >
                                            <span className="flex items-center gap-2">
                                                {link.name === 'Order Status' && <Navigation size={18} className="text-primary" />}
                                                {link.name}
                                                {link.name === 'Order Status' && undeliveredCount > 0 && (
                                                    <span className="bg-primary text-secondary text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                                                        {undeliveredCount}
                                                    </span>
                                                )}
                                            </span>
                                            <ChevronRight size={18} className="text-gray-500 opacity-40" />
                                        </a>
                                    </motion.div>
                                ))}

                            <motion.div
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4, duration: 0.3 }}
                                className="pt-4"
                            >
                                <Button
                                    className="w-full h-12 text-base font-bold bg-gradient-to-r from-primary to-orange-500 shadow-[0_0_20px_rgba(255,165,0,0.25)] rounded-xl border-0 text-white"
                                    onClick={() => { setIsMobileMenuOpen(false); navigate('/book-table'); }}
                                >
                                    Book a Table
                                </Button>
                            </motion.div>

                            {/* Mobile Auth Management Footer */}
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.5 }}
                                className="mt-auto pt-6 border-t border-white/5"
                            >
                                {isAuthenticated && user ? (
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-3 px-4 py-3 bg-white/5 rounded-xl border border-white/10 mb-2">
                                            <img src={avatarSrc} alt={user.name} className="w-10 h-10 rounded-full object-cover border border-orange-400/50" />
                                            <div>
                                                <p className="text-white font-semibold text-sm">{user.name}</p>
                                                <p className="text-[10px] text-orange-400 font-bold uppercase tracking-widest">Verified Account</p>
                                            </div>
                                        </div>
                                        <button onClick={() => { setIsMobileMenuOpen(false); navigate('/account'); }} className="w-full flex items-center gap-3 px-3 py-2.5 text-gray-300 rounded-xl hover:bg-white/5 transition-all text-sm font-medium">
                                            <User size={16} className="text-orange-400" /> My Account
                                        </button>
                                        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 text-red-400 rounded-xl hover:bg-red-500/5 transition-all text-sm font-medium">
                                            <LogOut size={16} /> Logout
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex flex-col gap-2 pt-2">
                                        <button
                                            onClick={() => { setIsMobileMenuOpen(false); navigate('/login'); }}
                                            className="flex items-center justify-center gap-2 text-primary bg-primary/10 px-6 py-2.5 rounded-xl border border-primary/20 font-bold text-sm"
                                        >
                                            <User size={16} /> Sign In
                                        </button>
                                        <button
                                            onClick={() => { setIsMobileMenuOpen(false); navigate('/signup'); }}
                                            className="flex items-center justify-center text-white bg-primary px-6 py-2.5 rounded-xl font-bold text-sm"
                                        >
                                            Sign Up
                                        </button>
                                    </div>
                                )}
                            </motion.div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
}