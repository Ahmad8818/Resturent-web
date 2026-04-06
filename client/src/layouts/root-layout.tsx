import React from 'react';
import { Navbar } from '@/components/common/navbar';
import { Footer } from '@/components/common/footer';
import { CartDrawer } from '@/components/common/cart-drawer';
import { OrderTypePopup } from '@/components/common/OrderTypePopup';
import { useCartStore } from '@/stores/useCartStore';

interface RootLayoutProps {
    children: React.ReactNode;
}

export function RootLayout({ children }: RootLayoutProps) {
    const { isCartOpen, setIsCartOpen } = useCartStore();

    return (
        <div className="min-h-screen flex flex-col">
            <Navbar />
            <OrderTypePopup />
            <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
            <main className="flex-grow">
                {children}
            </main>
            <Footer />
        </div>
    );
}
