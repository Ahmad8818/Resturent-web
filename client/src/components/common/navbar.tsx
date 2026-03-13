import { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { ShoppingCart, User, Search, Menu as MenuIcon, X, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import AnimatedContent from '@/components/common/animated-content';
import { useCartStore } from '@/stores/useCartStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { motion, AnimatePresence } from 'framer-motion';

const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Menu', href: '/#menu' },
    { name: 'About', href: '/about' },
    { name: 'Book Table', href: '/book-table' },
];

const mobileNavLinks = [
    { name: 'Home', href: '/' },
    { name: 'Menu', href: '/#menu' },
    { name: 'About', href: '/about' },
    { name: 'Get Order', href: '/cart' },
    { name: 'Book Table', href: '/book-table' },
];

export function Navbar() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const { items, toggleCart, isCartOpen } = useCartStore();
    const { user, login } = useAuthStore();
    const cartCount = items.length;
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Prevent body scroll when mobile menu is open
    useEffect(() => {
        if (isMobileMenuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => { document.body.style.overflow = 'unset'; };
    }, [isMobileMenuOpen]);

    // Close menu on route change
    useEffect(() => {
        setIsMobileMenuOpen(false);
    }, [location.pathname]);

    const handleMobileCartClick = () => {
        setIsMobileMenuOpen(false);
        if (!isCartOpen) toggleCart();
    };

    return (
        <nav
            className={cn(
                'fixed top-0 left-0 right-0 z-[60] transition-all duration-300 px-6 py-4',
                isScrolled ? 'bg-zinc-950/90 backdrop-blur-md shadow-lg border-b border-white/5' : 'bg-transparent'
            )}
        >
            <AnimatedContent direction="vertical" distance={-50} className="max-w-7xl mx-auto flex items-center justify-between">
                {/* Logo */}
                <Link to="/" className="text-3xl font-heading text-white hover:text-primary transition-colors z-50 relative">
                    Feane
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden lg:flex items-center space-x-8">
                    {navLinks.map((link) => (
                        <a
                            key={link.name}
                            href={link.href}
                            className="text-white hover:text-primary transition-colors uppercase tracking-widest text-sm font-medium"
                        >
                            {link.name}
                        </a>
                    ))}
                </div>

                {/* Action Icons (Desktop) */}
                <div className="hidden lg:flex items-center space-x-6">
                    <button className="text-white hover:text-primary transition-colors">
                        <Search size={20} />
                    </button>
                    <button
                        onClick={toggleCart}
                        className="text-white hover:text-primary transition-colors relative"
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
                    {user ? (
                        <button
                            onClick={() => navigate('/profile')}
                            className="text-white hover:text-primary transition-colors flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full border border-white/20"
                        >
                            <User size={18} />
                            <span className="text-xs font-bold uppercase">{user.name.split(' ')[0]}</span>
                        </button>
                    ) : (
                        <Button
                            variant="primary"
                            size="sm"
                            onClick={() => navigate('/login')}
                        >
                            Login
                        </Button>
                    )}
                </div>

                {/* Mobile Right Section */}
                <div className="flex lg:hidden items-center space-x-5 z-[70] relative">
                    {/* Mobile Cart */}
                    <button
                        onClick={handleMobileCartClick}
                        className="text-white hover:text-primary transition-colors relative flex items-center justify-center active:scale-95"
                    >
                        <ShoppingCart size={24} />
                        <AnimatePresence>
                            {cartCount > 0 && (
                                <motion.span
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    exit={{ scale: 0 }}
                                    className="absolute -top-2 -right-2 bg-primary text-secondary text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center shadow-[0_0_10px_rgba(255,165,0,0.5)] border border-zinc-950"
                                >
                                    {cartCount}
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </button>

                    {/* Mobile Menu Button */}
                    <button
                        className="text-white hover:text-primary transition-colors active:scale-95"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        <motion.div
                            initial={false}
                            animate={{ rotate: isMobileMenuOpen ? 90 : 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            {isMobileMenuOpen ? <X size={28} /> : <MenuIcon size={28} />}
                        </motion.div>
                    </button>
                </div>
            </AnimatedContent>

            {/* Mobile Menu Drawer Overlay */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: '100dvh' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.4, ease: [0.04, 0.62, 0.23, 0.98] }}
                        className="lg:hidden fixed top-0 left-0 w-full bg-zinc-950/98 backdrop-blur-3xl border-t border-white/5 shadow-2xl z-[50] overflow-hidden flex flex-col pt-20"
                    >
                        {/* Close Button inside Drawer */}
                        <div className="flex justify-end px-6 mb-2">
                            <button
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-all active:scale-95 flex items-center gap-2 border border-white/5 bg-white/5"
                            >
                                <span className="text-sm font-medium pr-1">Close</span>
                                <X size={20} />
                            </button>
                        </div>

                        <div className="flex-1 flex flex-col p-6 space-y-2 overflow-y-auto w-full max-w-md mx-auto relative z-10">
                            {mobileNavLinks.map((link, idx) => {
                                const isActionItem = link.name === 'Get Order';
                                return (
                                    <motion.div
                                        initial={{ opacity: 0, x: -30 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.1 + idx * 0.1, duration: 0.4 }}
                                        key={link.name}
                                    >
                                        {isActionItem ? (
                                            <button
                                                onClick={handleMobileCartClick}
                                                className="w-full flex items-center justify-between py-4 text-gray-200 hover:text-primary text-xl font-medium border-b border-white/5 active:bg-white/5 px-4 rounded-xl transition-all"
                                            >
                                                {link.name}
                                                <ChevronRight size={20} className="text-gray-500 opacity-50" />
                                            </button>
                                        ) : (
                                            <a
                                                href={link.href}
                                                className="flex items-center justify-between py-4 text-gray-200 hover:text-primary text-xl font-medium border-b border-white/5 active:bg-white/5 px-4 rounded-xl transition-all"
                                            >
                                                {link.name}
                                                <ChevronRight size={20} className="text-gray-500 opacity-50" />
                                            </a>
                                        )}
                                    </motion.div>
                                )
                            })}

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.6, duration: 0.4 }}
                                className="pt-8 pb-4"
                            >
                                <Button
                                    className="w-full h-14 text-lg font-bold bg-gradient-to-r from-primary to-orange-500 hover:from-primary/90 hover:to-orange-500/90 shadow-[0_0_20px_rgba(255,165,0,0.3)] rounded-xl border-0 text-white"
                                    onClick={() => {
                                        setIsMobileMenuOpen(false);
                                        navigate('/book-table');
                                    }}
                                >
                                    Book a Table
                                </Button>
                            </motion.div>

                            {/* Mobile User Profile Link */}
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.7 }}
                                className="mt-8 pb-8 pt-6 border-t border-white/5 flex justify-center"
                            >
                                {user ? (
                                    <button
                                        onClick={() => { setIsMobileMenuOpen(false); navigate('/profile'); }}
                                        className="flex items-center gap-3 text-gray-400 hover:text-white"
                                    >
                                        <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
                                            <User size={24} />
                                        </div>
                                        <div className="flex flex-col items-start leading-tight">
                                            <span className="text-xs text-primary font-bold tracking-widest uppercase">Verified</span>
                                            <span className="font-medium text-lg text-white">{user.name}</span>
                                        </div>
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => { setIsMobileMenuOpen(false); navigate('/login'); }}
                                        className="flex items-center gap-3 text-primary hover:text-primary/80 bg-primary/10 px-8 py-3 rounded-full border border-primary/20"
                                    >
                                        <User size={20} />
                                        <span className="font-bold text-lg">Sign In</span>
                                    </button>
                                )}
                            </motion.div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
}
