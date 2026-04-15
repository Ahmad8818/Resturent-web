import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import AnimatedContent from '@/components/common/animated-content';
import { ArrowRight, UtensilsCrossed, CalendarDays } from 'lucide-react';

const HERO_IMAGES = [
    {
        url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=1500&auto=format&fit=crop",
        alt: "Gourmet Burger",
    },
    {
        url: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=1500&auto=format&fit=crop",
        alt: "Wood-Fired Pizza",
    },
    {
        url: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?q=80&w=1500&auto=format&fit=crop",
        alt: "Crispy Fried Chicken",
    },
    {
        url: "https://images.unsplash.com/photo-1600891964092-4316c288032e?q=80&w=1500&auto=format&fit=crop",
        alt: "Premium Steak",
    }
];

export function Hero() {
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const heroRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentImageIndex((prev) => (prev + 1) % HERO_IMAGES.length);
        }, 5500); // 5.5 seconds
        return () => clearInterval(interval);
    }, []);

    return (
        <section ref={heroRef} className="relative min-h-screen flex items-center overflow-hidden pt-20 pb-16">
            {/* Immersive animated video-like background */}
            <div className="absolute inset-0 z-0 bg-zinc-950">
                {/* Multi-layered gradient with animation */}
                <div className="absolute inset-0 gradient-animate opacity-40" />

                {/* Dark premium background with glassmorphism glow */}
                <div className="absolute inset-0 z-0">
                    <div className="absolute top-1/4 -left-64 w-[500px] h-[500px] bg-primary/30 rounded-full blur-[120px] animate-pulse will-change-transform" />
                    <div className="absolute top-1/2 -right-64 w-[600px] h-[600px] bg-orange-600/20 rounded-full blur-[150px]" style={{ animation: 'float 8s ease-in-out infinite' }} />
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-primary/20 rounded-full blur-[100px]" />

                    {/* Noise overlay for texture depth */}
                    <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }} />

                    {/* Depth overlay */}
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/10 to-black/30" />
                </div>
            </div>

            <div className="container mx-auto px-6 relative z-10">
                <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">

                    {/* Text Content */}
                    <div className="w-full lg:w-1/2 pt-10 lg:pt-0">
                        <AnimatedContent
                            direction="vertical"
                            distance={40}
                            duration={0.8}
                            className="text-white space-y-8"
                        >
                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md">
                                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                                <span className="text-sm font-medium tracking-wide text-gray-300">New Premium Menu Available</span>
                            </div>

                            <h1 className="text-5xl md:text-7xl font-heading leading-[1.1] tracking-tight">
                                Crafted for True <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-orange-400">
                                    Food Lovers
                                </span>
                            </h1>

                            <p className="text-lg md:text-xl text-gray-400 leading-relaxed max-w-xl font-light">
                                Experience a symphony of flavors crafted with passion. We blend premium ingredients with modern culinary artistry to deliver unforgettable dining moments.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-4 pt-4">
                                <a href="#menu" className="group">
                                    <Button size="lg" className="w-full sm:w-auto h-14 px-8 text-lg font-semibold bg-gradient-to-r from-primary to-orange-500 hover:from-primary/90 hover:to-orange-500/90 shadow-[0_0_30px_rgba(255,165,0,0.3)] hover:shadow-[0_0_40px_rgba(255,165,0,0.5)] transition-all duration-300 border-0">
                                        View Menu
                                        <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                    </Button>
                                </a>
                                <Link to="/book-table" className="group">
                                    <Button variant="outline" size="lg" className="w-full sm:w-auto h-14 px-8 text-lg font-semibold bg-white/5 border-white/10 hover:bg-white/10 hover:text-yellow-500 text-white backdrop-blur-md transition-all duration-300">
                                        <CalendarDays className="mr-2 w-5 h-5 text-primary" />
                                        Book a Table
                                    </Button>
                                </Link>
                                {/* <a href="#menu" className="group hidden sm:block">
                                    <Button variant="ghost" size="lg" className="h-14 px-6 text-gray-300 hover:text-white hover:bg-white/5 transition-all duration-300">
                                        <UtensilsCrossed className="mr-2 w-5 h-5" />
                                        View Menu
                                    </Button>
                                </a> */}
                            </div>

                            {/* Trust badges / stats */}
                            <div className="pt-8 flex items-center gap-8 border-t border-white/10">
                                <div>
                                    <p className="text-3xl font-heading text-white">4.9<span className="text-primary text-xl">★</span></p>
                                    <p className="text-sm text-gray-500">2k+ Reviews</p>
                                </div>
                                <div className="w-px h-10 bg-white/10" />
                                <div>
                                    <p className="text-3xl font-heading text-white">50<span className="text-primary">+</span></p>
                                    <p className="text-sm text-gray-500">Signature Dishes</p>
                                </div>
                                <div className="w-px h-10 hidden sm:block bg-white/10" />
                                <div className="hidden sm:block">
                                    <p className="text-3xl font-heading text-white">100<span className="text-primary">%</span></p>
                                    <p className="text-sm text-gray-500">Fresh Ingredients</p>
                                </div>
                            </div>
                        </AnimatedContent>
                    </div>

                    {/* 3D Image Content */}
                    <div className="w-full lg:w-1/2 relative h-[500px] lg:h-[650px] flex items-center justify-center">
                        {/* Glowing backing for the image */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] md:w-[450px] md:h-[450px] bg-gradient-to-tr from-primary/30 to-orange-500/10 rounded-full blur-3xl z-0" />

                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentImageIndex}
                                initial={{ opacity: 0, scale: 0.95, y: 30 }}
                                animate={{
                                    opacity: 1,
                                    scale: 1,
                                    y: [0, -20, 0] // Floating animation
                                }}
                                exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.5 } }}
                                transition={{
                                    opacity: { duration: 0.8 },
                                    scale: { duration: 0.8, type: "spring", bounce: 0.4 },
                                    y: { duration: 6, repeat: Infinity, ease: "easeInOut" }
                                }}
                                className="relative z-10 w-full max-w-[600px] h-full flex items-center justify-center"
                            >
                                {/* Premium floating object image - using a high-q isolated transparent burger image */}
                                <img
                                    src={HERO_IMAGES[currentImageIndex].url}
                                    alt={HERO_IMAGES[currentImageIndex].alt}
                                    className="w-[80%] md:w-full object-cover drop-shadow-[0_30px_30px_rgba(0,0,0,0.6)] rounded-full border-4 border-white/5 shadow-2xl aspect-square"
                                    style={{
                                        maskImage: "radial-gradient(circle, black 60%, transparent 100%)",
                                        WebkitMaskImage: "radial-gradient(circle, black 60%, transparent 100%)"
                                    }}
                                />

                                {/* Floating decorative elements representing 3D nature */}
                                <motion.div
                                    animate={{ y: [0, 15, 0], rotate: [0, 10, 0] }}
                                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                                    className="absolute top-1/4 -right-4 w-16 h-16 bg-gradient-to-br from-white/20 to-white/5 backdrop-blur-2xl border border-white/30 rounded-2xl flex items-center justify-center shadow-2xl rotate-12 will-change-transform"
                                >
                                    <span className="text-2xl drop-shadow-lg">🌿</span>
                                </motion.div>

                                <motion.div
                                    animate={{ y: [0, -20, 0], rotate: [0, -15, 0] }}
                                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                                    className="absolute bottom-1/4 -left-8 w-20 h-20 bg-gradient-to-br from-orange-500/20 to-orange-600/10 backdrop-blur-2xl border border-orange-500/30 rounded-full flex items-center justify-center shadow-2xl -rotate-12 will-change-transform"
                                >
                                    <span className="text-3xl drop-shadow-lg">🔥</span>
                                </motion.div>

                                <motion.div
                                    animate={{ y: [0, 10, 0], scale: [1, 1.05, 1] }}
                                    transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
                                    className="absolute top-10 left-10 px-4 py-2 glass-intense rounded-xl shadow-2xl flex items-center gap-2 will-change-transform"
                                >
                                    {/* <div className="text-primary font-bold">hotest</div> */}
                                    <div className="text-xs text-gray-300 leading-tight">hotest<br /></div>
                                    <div className="text-primary font-bold">deals</div>
                                </motion.div>
                            </motion.div>
                        </AnimatePresence>
                    </div>

                </div>
            </div>
        </section>
    );
}
