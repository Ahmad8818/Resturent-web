import { ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { offers } from '@/data/menu';
import AnimatedContent from '@/components/common/animated-content';
import o1 from '@/assets/o1.jpg';
import o2 from '@/assets/o2.jpg';

const images: Record<string, string> = {
    'o1.jpg': o1,
    'o2.jpg': o2,
};

export function Offers() {
    return (
        <section className="py-20 bg-white">
            <div className="container mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {offers.map((offer, index) => (
                        <AnimatedContent
                            key={offer.id}
                            direction="horizontal"
                            reverse={index % 2 !== 0}
                            distance={50}
                            delay={index * 0.2}
                            className="relative bg-secondary rounded-2xl overflow-hidden flex items-center p-6 min-h-[250px] group transition-all"
                        >
                            <div className="relative z-10 w-1/2 text-white">
                                <h3 className="text-3xl font-heading mb-2">{offer.title}</h3>
                                <div className="text-4xl font-bold text-primary mb-4">
                                    {offer.discount}
                                </div>
                                <a href="#menu">
                                    <Button size="md" className="group-hover:bg-orange-400">
                                        Order Now <ShoppingCart className="ml-2 w-4 h-4" />
                                    </Button>
                                </a>
                            </div>
                            <div className="absolute right-0 top-0 bottom-0 w-1/2 overflow-hidden">
                                <img
                                    src={images[offer.image]}
                                    alt={offer.title}
                                    className="h-full w-full object-cover rounded-l-full border-4 border-primary transition-transform duration-500 group-hover:scale-110"
                                />
                            </div>
                        </AnimatedContent>
                    ))}
                </div>
            </div>
        </section>
    );
}
