import React, { useState, useEffect } from 'react';
import { Navbar } from '@/components/common/navbar';
import { Footer } from '@/components/common/footer';
import { CartDrawer } from '@/components/common/cart-drawer';
import { BranchSelector } from '@/components/BranchSelector/BranchSelector';
import { LoginDrawer } from '@/components/LoginDrawer/LoginDrawer';
import { useCart } from '@/hooks/useCart';
import { useBranch } from '@/hooks/useBranch';
import { useCustomer } from '@/hooks/useCustomer';

interface RootLayoutProps {
    children: React.ReactNode;
}

export function RootLayout({ children }: RootLayoutProps) {
    const { isCartOpen, setIsCartOpen } = useCart();
    const { selectedBranch } = useBranch();
    const { isAuthDrawerOpen, setAuthDrawerOpen } = useCustomer();
    const [isBranchSelectorOpen, setIsBranchSelectorOpen] = useState(false);

    // Auto-open branch selector if no branch selected
    useEffect(() => {
        if (!selectedBranch) {
            setIsBranchSelectorOpen(true);
        }
    }, [selectedBranch]);

    return (
        <div className="min-h-screen flex flex-col">
            <Navbar onChangeBranch={() => setIsBranchSelectorOpen(true)} />
            <BranchSelector 
                isOpen={isBranchSelectorOpen} 
                onClose={() => setIsBranchSelectorOpen(false)} 
                canDismiss={!!selectedBranch} 
            />
            <LoginDrawer 
                isOpen={isAuthDrawerOpen} 
                onClose={() => setAuthDrawerOpen(false)} 
            />
            <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
            <main className="flex-grow">
                {children}
            </main>
            <Footer />
        </div>
    );
}

