import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

import { useFeaturedMenu } from '@/hooks/useMenu';
import { MenuCard } from '@/components/common/MenuCard';
import AnimatedContent from '@/components/common/animated-content';

export function FeaturedMenu() {
    const { data: featuredData, isLoading, isError } = useFeaturedMenu();

    if (isLoading || isError || !featuredData?.data?.items?.length) return null;

    return (
        <section id="featured" className="py-20 bg-white">
            <div className="container mx-auto px-6">
                <AnimatedContent threshold={0.2} className="text-center mb-12">
                    <h2 className="text-5xl font-heading text-secondary mb-4">Chef's Specials</h2>
                    <p className="text-gray-500 max-w-2xl mx-auto">
                        Experience our most loved and highly recommended signature dishes.
                    </p>
                </AnimatedContent>

                <div className="relative px-4">
                    <Swiper
                        modules={[Autoplay, Pagination, Navigation]}
                        spaceBetween={30}
                        slidesPerView={1}
                        autoplay={{
                            delay: 4000,
                            disableOnInteraction: false,
                        }}
                        navigation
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
