import React from 'react';
import useHomeData from '@/hooks/useHomeData';
import HeroSection from '@/components/home/HeroSection';
import CategoriesSection from '../components/home/CategoriesSection';
// import FeaturesSection from '../components/home/FeaturesSection';
import PromotionBanner from '../components/home/PromotionBanner';
import WhyChooseUs from '../components/home/WhyChooseUs';
import TestimonialsSection from '../components/home/TestimonialsSection';
import BranchesSection from '../components/home/BranchesSection';
// import MobileAppSection from '../components/home/MobileAppSection';
// import FAQSection from '../components/home/FAQSection';
// import NewsletterSection from '../components/home/NewsletterSection';
import { PopularSection } from '../components/menu/PopularSection';
import { Hero } from '@/components/sections/hero';
import { FloatingCart } from '@/components/menu';
import { useCart } from '@/hooks/useCart';

const HomePage: React.FC = () => {
  const { categories, featured, branches } = useHomeData();
  const {items:cartitems} = useCart();

  return (
    <div className="bg-[#FAFAFA] min-h-screen">
        <Hero/>
      <HeroSection />

      <main className="px-4 md:px-6 lg:px-8">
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
