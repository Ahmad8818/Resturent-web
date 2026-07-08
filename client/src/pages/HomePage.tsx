import React, { useEffect, useState } from 'react';
import useHomeData from '@/hooks/useHomeData';
import CategoriesSection from '../components/home/CategoriesSection';
// import FeaturesSection from '../components/home/FeaturesSection';
import PromotionBanner from '../components/home/PromotionBanner';
import WhyChooseUs from '../components/home/WhyChooseUs';
import TestimonialsSection from '../components/home/TestimonialsSection';
import BranchesSection from '../components/home/BranchesSection';
import { ReviewPromptModal } from '../components/home/ReviewPromptModal';
// import MobileAppSection from '../components/home/MobileAppSection';
// import FAQSection from '../components/home/FAQSection';
// import NewsletterSection from '../components/home/NewsletterSection';
import { PopularSection } from '../components/menu/PopularSection';
import { Hero } from '@/components/sections/hero';
import { FloatingCart } from '@/components/menu';
import { useCart } from '@/hooks/useCart';
import { useBranchContext } from '@/context/BranchContext';
import { useAuth } from '@/hooks/useAuth';
import { reviewService, IPendingReviewOrder } from '@/services/review.service';

const HomePage: React.FC = () => {
  const { categories, featured, branches } = useHomeData();
  const { items: cartitems } = useCart();
  const { selectedBranch } = useBranchContext();
  const { user } = useAuth();
  const [pendingReviewOrder, setPendingReviewOrder] = useState<IPendingReviewOrder | null>(null);
  const [showReviewPrompt, setShowReviewPrompt] = useState(false);

  useEffect(() => {
    const storedHiddenOrderId = localStorage.getItem('hiddenReviewPromptOrderId');

    const fetchPendingReview = async () => {
      if (!user || !selectedBranch) {
        setPendingReviewOrder(null);
        setShowReviewPrompt(false);
        return;
      }

      try {
        const order = await reviewService.getPendingReviewOrder(selectedBranch._id);
        setPendingReviewOrder(order);
        setShowReviewPrompt(Boolean(order && order._id !== storedHiddenOrderId));
      } catch (error) {
        console.warn('[HomePage] No pending review order available or failed to load it.', error);
        setPendingReviewOrder(null);
        setShowReviewPrompt(false);
      }
    };

    fetchPendingReview();
  }, [user, selectedBranch]);

  return (
    <div className="bg-[#FAFAFA] min-h-screen">
        <Hero/>
      {/* <HeroSection /> */}

      <main className="px-4 md:px-6 lg:px-8">
        <ReviewPromptModal
          order={pendingReviewOrder as IPendingReviewOrder}
          isOpen={showReviewPrompt}
          onClose={() => setShowReviewPrompt(false)}
          onHide={() => {
            if (pendingReviewOrder) {
              localStorage.setItem('hiddenReviewPromptOrderId', pendingReviewOrder._id);
            }
            setShowReviewPrompt(false);
          }}
        />

        <section className="mt-10">
          <CategoriesSection categoriesQuery={categories} />
        </section>

        {/* <section className="mt-12">
          <FeaturesSection />
        </section> */}

        <section className="mt-12">
          {featured.data?.data?.items && (
            <PopularSection items={featured.data.data.items.slice(0, 8)} />
          )}
        </section>

        <section className="mt-12">
          <PromotionBanner />
        </section>

        <section className="mt-12">
          <WhyChooseUs />
        </section>

        <section className="mt-12">
          <TestimonialsSection />
        </section>

        <section className="mt-12">
          <BranchesSection branchesQuery={branches} />
        </section>

        {/* <section className="mt-12">
          <MobileAppSection />
        </section> */}

        {/* <section className="mt-12">
          <FAQSection />
        </section> */}

        {/* <section className="mt-12 mb-20">
          <NewsletterSection />
        </section> */}
      </main>
      <FloatingCart items={cartitems}/>
    </div>
  );
};

export default HomePage;
