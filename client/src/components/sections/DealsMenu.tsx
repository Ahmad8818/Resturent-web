import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

import { useDealsMenu } from '@/hooks/useMenu';
import { MenuCard } from '@/components/common/MenuCard';
import AnimatedContent from '@/components/common/animated-content';

export function DealsMenu() {
    const { data: dealsData, isLoading, isError } = useDealsMenu();

    if (isLoading || isError || !dealsData?.data?.items?.length) return null;

    return (
        <section id="deals" className="py-20 bg-white">
            <div className="container mx-auto px-6">
                <AnimatedContent threshold={0.2} className="text-center mb-12">
                    <h2 className="text-5xl font-heading text-secondary mb-4">Hot Deals</h2>
                    <p className="text-gray-500 max-w-2xl mx-auto">
                        Grab your favorite dishes at unbeatable prices. Limited time offers only!
                    </p>
                </AnimatedContent>

                <div className="relative px-4">
                    <Swiper
                        modules={[Autoplay, Pagination, Navigation]}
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
                        {dealsData.data.items.map((item, index) => (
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
