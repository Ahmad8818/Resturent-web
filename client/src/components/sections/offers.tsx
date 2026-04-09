import { ShoppingCart } from 'lucide-react';
import { motion } from 'framer-motion';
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
        <section className="py-20 bg-gradient-to-b from-white via-gray-50 to-white relative">
            {/* Decorative background elements */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl pointer-events-none" />
            
            <div className="container mx-auto px-6 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {offers.map((offer, index) => (
                        <AnimatedContent
                            key={offer.id}
                            direction="horizontal"
                            reverse={index % 2 !== 0}
                            distance={50}
                            delay={index * 0.2}
                            className="relative bg-gradient-to-br from-secondary to-secondary/80 rounded-3xl overflow-hidden flex items-center p-6 min-h-[250px] group transition-all will-change-transform"
                        >
                            {/* Glassmorphism overlay */}
                            <div className="absolute inset-0 glass opacity-10" />
                            
                            {/* Animated gradient background */}
                            <motion.div 
                                animate={{ opacity: [0.5, 1, 0.5] }}
                                transition={{ duration: 4, repeat: Infinity }}
                                className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-orange-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                            />
                            
                            <div className="relative z-10 w-1/2 text-white">
                                <motion.h3 
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.2 }}
                                    className="text-3xl font-heading mb-2"
                                >
                                    {offer.title}
                                </motion.h3>
                                <motion.div 
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    whileInView={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: index * 0.2 + 0.1 }}
                                    className="text-4xl font-bold text-primary mb-4 drop-shadow-lg"
                                >
                                    {offer.discount}
                                </motion.div>
                                <motion.a 
                                    href="#menu"
                                    initial={{ opacity: 0, y: 10 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.2 + 0.2 }}
                                >
                                    <Button 
                                        size="md" 
                                        className="bg-gradient-to-r from-primary to-orange-500 hover:from-primary/90 hover:to-orange-500/90 group-hover:shadow-lg group-hover:shadow-primary/50 transition-all duration-300"
                                    >
                                        Order Now <ShoppingCart className="ml-2 w-4 h-4" />
                                    </Button>
                                </motion.a>
                            </div>
                            
                            {/* Image with enhanced effects */}
                            <motion.div 
                                className="absolute right-0 top-0 bottom-0 w-1/2 overflow-hidden"
                                whileHover={{ scale: 1.05 }}
                                transition={{ duration: 0.6 }}
                            >
                                <motion.img
                                    src={images[offer.image]}
                                    alt={offer.title}
                                    whileHover={{ scale: 1.15, rotate: 5 }}
                                    transition={{ duration: 0.6 }}
                                    className="h-full w-full object-cover rounded-l-full border-4 border-primary transition-transform duration-500 will-change-transform"
                                />
                            </motion.div>
                        </AnimatedContent>
                    ))}
                </div>
            </div>
        </section>
    );
}
