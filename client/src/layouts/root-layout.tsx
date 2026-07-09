import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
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

// sessionStorage key — persists across SPA navigation but resets on tab close
const SESSION_BRANCH_PROMPTED_KEY = 'branch_prompt_shown';

export function RootLayout({ children }: RootLayoutProps) {
    const { isCartOpen, setIsCartOpen } = useCart();
    const { selectedBranch, isBranchHydrated } = useBranch();
    const { isAuthDrawerOpen, setAuthDrawerOpen } = useCustomer();
    const [isBranchSelectorOpen, setIsBranchSelectorOpen] = useState(false);

    const location = useLocation();

    useEffect(() => {
        // Guard 1: Wait until BranchContext has finished loading from localStorage.
        // selectedBranch is null during the async load — we must not act on that.
        if (!isBranchHydrated) return;

        // Guard 2: If user already has a branch selected (restored from localStorage), done.
        if (selectedBranch) return;

        // Guard 3: We only prompt once per browser session (survives SPA navigation,
        // resets on tab/browser close). This prevents the selector from re-opening
        // if user dismisses it or navigates around.
        const alreadyPrompted = sessionStorage.getItem(SESSION_BRANCH_PROMPTED_KEY);
        if (alreadyPrompted) return;

        // First time this session with no branch — show the selector
        sessionStorage.setItem(SESSION_BRANCH_PROMPTED_KEY, '1');
        setIsBranchSelectorOpen(true);

    }, [isBranchHydrated, selectedBranch]);

    useEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }, [location.pathname]);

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
