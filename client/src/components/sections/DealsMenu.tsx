import { Swiper, SwiperSlide } from 'swiper/react';
import type { SwiperRef } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import { motion } from 'framer-motion';
import { useMemo, useRef } from 'react';

import { useDealsMenu } from '@/hooks/useMenu';
import { MenuCard } from '@/components/common/MenuCard';
import AnimatedContent from '@/components/common/animated-content';
import { isDealCurrentlyAvailable } from '@/utils/dealAvailability';
import { useDealClock } from '@/hooks/useDealClock';

export function DealsMenu() {
    const { data: dealsData, isLoading, isError } = useDealsMenu();
    const swiperRef = useRef<SwiperRef | null>(null);
    const now = useDealClock();
    const activeDeals = useMemo(
        () => (dealsData?.data?.items ?? []).filter((item) => isDealCurrentlyAvailable(item, now)),
        [dealsData, now],
    );

    if (isLoading || isError || activeDeals.length === 0) return null;

    const handleMouseEnter = () => {
        if (swiperRef.current && swiperRef.current.swiper) {
            swiperRef.current.swiper.autoplay.pause();
        }
    };

    const handleMouseLeave = () => {
        if (swiperRef.current && swiperRef.current.swiper) {
            swiperRef.current.swiper.autoplay.resume();
        }
    };

    return (
        <section id="deals" className="py-20 bg-gradient-to-br from-red-50/30 via-white to-red-50/30 relative">
            {/* Decorative background elements */}
            <div className="absolute top-0 left-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
            
            <div className="container mx-auto px-6 relative z-10">
                <AnimatedContent threshold={0.2} className="text-center mb-12">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-100/50 border border-red-200 mb-6 backdrop-blur-sm"
                    >
                        <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                        <span className="text-sm font-medium text-red-600">Limited Time Only</span>
                    </motion.div>
                    
                    <motion.h2 
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                        className="text-5xl font-heading text-secondary mb-4"
                    >
                        Hot Deals
                    </motion.h2>
                    <motion.p 
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="text-gray-500 max-w-2xl mx-auto font-light"
                    >
                        Grab your favorite dishes at unbeatable prices. Limited time offers only!
                    </motion.p>
                </AnimatedContent>

                <div className="relative px-4" onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
                    <Swiper
                        ref={swiperRef}
                        modules={[Autoplay, Pagination]}
                        spaceBetween={30}
                        slidesPerView={1}
                        autoplay={{
                            delay: 3500,
                            disableOnInteraction: false,
                        }}
                        pagination={{
                            clickable: true,
                            dynamicBullets: true,
                        }}
                        breakpoints={{
                            640: {
                                slidesPerView: 2,
                            },
                            1024: {
                                slidesPerView: 3,
                            },
                        }}
                        className="pb-16"
                    >
                        {activeDeals.map((item, index) => (
                            <SwiperSlide key={item._id} className="h-auto">
                                <MenuCard item={item} index={index} />
                            </SwiperSlide>
                        ))}
                    </Swiper>
                </div>
            </div>
        </section>
    );
}
