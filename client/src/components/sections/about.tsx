import { Button } from '@/components/ui/button';
import AnimatedContent from '@/components/common/animated-content';
import { motion, useScroll, useTransform } from 'framer-motion';
import { CheckCircle2, ChevronRight, Play } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';

export function About() {
    const sectionRef = useRef(null);
    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ["start end", "end start"]
    });

    // Subtle parallax effect based on scroll
    const yParallax = useTransform(scrollYProgress, [0, 1], [50, -50]);

    return (
        <section ref={sectionRef} id="about" className="py-24 bg-zinc-950 text-white overflow-hidden relative border-t border-white/5">
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-orange-500/5 rounded-full blur-[120px] -z-10 cursor-default pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-yellow-500/5 rounded-full blur-[100px] -z-10 cursor-default pointer-events-none" />

            <div className="container mx-auto px-6 relative z-10">
                <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24">

                    {/* 3D Image Column */}
                    <div className="w-full lg:w-1/2 relative h-[500px] lg:h-[600px] flex justify-center items-center">
                        <AnimatedContent direction="horizontal" distance={-80} duration={0.8} className="relative w-full h-full flex justify-center items-center">
                            {/* Ambient glow behind image */}
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-gradient-to-tr from-orange-500/20 to-amber-500/20 rounded-full blur-3xl -z-10 pointer-events-none" />

                            <motion.div
                                style={{ y: yParallax }}
                                className="relative rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 group aspect-[4/5] w-full max-w-md mx-auto"
                            >
                                <motion.img
                                    animate={{ scale: [1, 1.05, 1] }}
                                    transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                                    src="https://images.unsplash.com/photo-1544025162-831e5e06acba?q=80&w=1500&auto=format&fit=crop"
                                    alt="Premium Culinary Experience"
                                    className="w-full h-full object-cover"
                                    loading="lazy"
                                />
                                {/* Glassmorphism overlay */}
                                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/20 to-transparent pointer-events-none" />

                                {/* Floating Play Button (Micro-interaction) */}
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 cursor-pointer hover:bg-white/20 hover:scale-110 transition-all duration-300 shadow-xl">
                                    <Play fill="white" size={24} className="ml-1 opacity-90" />
                                </div>

                                {/* Floating stats card */}
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: 0.5 }}
                                    className="absolute bottom-6 left-6 right-6 p-5 rounded-2xl bg-zinc-900/80 backdrop-blur-xl border border-white/10 shadow-2xl"
                                >
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500 drop-shadow-sm" style={{ fontFamily: "'Playfair Display', serif" }}>15+</div>
                                            <div className="text-sm text-gray-400 font-medium tracking-wide">Years Experience</div>
                                        </div>
                                        <div className="h-12 w-px bg-white/20" />
                                        <div>
                                            <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500 drop-shadow-sm" style={{ fontFamily: "'Playfair Display', serif" }}>Master</div>
                                            <div className="text-sm text-gray-400 font-medium tracking-wide">Chefs Inside</div>
                                        </div>
                                    </div>
                                </motion.div>
                            </motion.div>

                            {/* Decorative floating ingredients/elements */}
                            <motion.div
                                animate={{ y: [-15, 15, -15], rotate: [0, 45, 0] }}
                                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                                className="absolute top-4 right-4 lg:-right-4 w-20 h-20 bg-white/5 backdrop-blur-md border border-white/10 rounded-full flex items-center justify-center z-10 shadow-xl"
                            >
                                <span className="text-3xl">🍅</span>
                            </motion.div>
                            <motion.div
                                animate={{ y: [15, -15, 15], rotate: [0, -45, 0] }}
                                transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                                className="absolute bottom-20 -left-6 lg:-left-12 w-16 h-16 bg-white/5 backdrop-blur-md border border-white/10 rounded-full flex items-center justify-center z-20 shadow-xl"
                            >
                                <span className="text-2xl">🍋</span>
                            </motion.div>
                        </AnimatedContent>
                    </div>

                    {/* Text Column */}
                    <AnimatedContent direction="horizontal" distance={80} duration={0.8} className="w-full lg:w-1/2 space-y-8">
                        <div>
                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 mb-6">
                                <span className="text-sm font-bold uppercase tracking-widest">Our Story</span>
                            </div>
                            <h2 className="text-5xl lg:text-6xl font-bold mb-6 leading-[1.1]" style={{ fontFamily: "'Playfair Display', serif" }}>
                                Where Taste Meets <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-orange-500 to-amber-600 drop-shadow-sm">Perfection</span>
                            </h2>
                        </div>

                        <div className="space-y-4" style={{ fontFamily: "'Inter', sans-serif" }}>
                            <p className="text-gray-300 leading-relaxed text-lg font-light">
                                Founded with a passion for exceptional culinary experiences, we bring you dishes crafted from the finest locally-sourced ingredients. Our master chefs combine traditional techniques with modern innovation to create bold, unforgettable flavors.
                            </p>
                            <p className="text-gray-300 leading-relaxed text-lg font-light">
                                Every meal is a masterpiece designed to delight your senses. We believe in quality, sustainability, and serving joy on every plate.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4">
                            {[
                                'Premium Quality Ingredients',
                                'Award-Winning Master Chefs',
                                'Hygienic Kitchen Environment',
                                'Fast & Fresh Delivery'
                            ].map((feature, idx) => (
                                <motion.div
                                    key={idx}
                                    whileHover={{ x: 5 }}
                                    className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-colors cursor-default"
                                >
                                    <div className="min-w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-400">
                                        <CheckCircle2 size={16} />
                                    </div>
                                    <span className="text-gray-200 font-medium text-sm">{feature}</span>
                                </motion.div>
                            ))}
                        </div>

                        <div className="pt-4 flex flex-col sm:flex-row items-start sm:items-center gap-6">
                            <Link to="/about" className="w-full sm:w-auto">
                                <Button size="lg" className="h-14 w-full px-8 text-lg font-semibold bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-0 shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:shadow-[0_0_30px_rgba(245,158,11,0.5)] transition-all hover:scale-105 rounded-xl">
                                    Read More
                                </Button>
                            </Link>
                            <Link to="/chefs" className="mx-auto sm:mx-0 group flex items-center gap-2 text-yellow-500 hover:text-yellow-400 font-semibold transition-colors">
                                <span className="text-lg border-b border-yellow-500/30 pb-1 group-hover:border-yellow-400/80 transition-colors">View Our Chefs</span>
                                <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </div>
                    </AnimatedContent>
                </div>
            </div>
        </section>
    );
}
