import { Swiper, SwiperSlide, type SwiperRef } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import { motion } from 'framer-motion';
import { useRef } from 'react';

import { useFeaturedMenu } from '@/hooks/useMenu';
import { MenuCard } from '@/components/common/MenuCard';
import AnimatedContent from '@/components/common/animated-content';

export function FeaturedMenu() {
    const { data: featuredData, isLoading, isError } = useFeaturedMenu();
    const swiperRef = useRef<SwiperRef>(null);

    if (isLoading || isError || !featuredData?.data?.items?.length) return null;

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
        <section id="featured" className="py-20 bg-gradient-to-br from-white via-gray-50 to-white relative">
            {/* Decorative background elements */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl pointer-events-none" />
            
            <div className="container mx-auto px-6 relative z-10">
                <AnimatedContent threshold={0.2} className="text-center mb-12">
                    <motion.h2 
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="text-5xl font-heading text-secondary mb-4"
                    >
                        Chef's Specials
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="text-gray-500 max-w-2xl mx-auto font-light"
                    >
                        Experience our most loved and highly recommended signature dishes.
                    </motion.p>
                </AnimatedContent>

                <div className="relative px-4" onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
                    <Swiper
                        ref={swiperRef}
                        modules={[Autoplay, Pagination]}
                        spaceBetween={30}
                        slidesPerView={1}
                        autoplay={{
                            delay: 4000,
                            disableOnInteraction: false,
                        }}
                        pagination={{ clickable: true, dynamicBullets: true }}
                        breakpoints={{
                            640: {
                                slidesPerView: 2,
                            },
                            1024: {
                                slidesPerView: 3,
                            },
                        }}
                        className="pb-12"
                    >
                        {featuredData.data.items.map((item, index) => (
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
