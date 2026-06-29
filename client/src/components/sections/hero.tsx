// import { useState, useEffect, useRef } from 'react';
// import { Button } from '@/components/ui/button';
// import { motion, AnimatePresence } from 'framer-motion';
// import { Link } from 'react-router-dom';
// import AnimatedContent from '@/components/common/animated-content';
// import { ArrowRight, CalendarDays } from 'lucide-react';

// const HERO_IMAGES = [
//     {
//         url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=1500&auto=format&fit=crop",
//         alt: "Gourmet Burger",
//     },
//     {
//         url: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=1500&auto=format&fit=crop",
//         alt: "Wood-Fired Pizza",
//     },
//     {
//         url: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?q=80&w=1500&auto=format&fit=crop",
//         alt: "Crispy Fried Chicken",
//     },
//     {
//         url: "https://images.unsplash.com/photo-1600891964092-4316c288032e?q=80&w=1500&auto=format&fit=crop",
//         alt: "Premium Steak",
//     }
// ];

// export function Hero() {
//     const [currentImageIndex, setCurrentImageIndex] = useState(0);
//     const heroRef = useRef<HTMLDivElement>(null);

//     useEffect(() => {
//         const interval = setInterval(() => {
//             setCurrentImageIndex((prev) => (prev + 1) % HERO_IMAGES.length);
//         }, 5500); // 5.5 seconds
//         return () => clearInterval(interval);
//     }, []);

//     return (
//         <section ref={heroRef} className="relative min-h-screen flex items-center overflow-hidden pt-20 pb-16">
//             {/* Immersive animated video-like background */}
//             <div className="absolute inset-0 z-0 bg-zinc-950">
//                 {/* Multi-layered gradient with animation */}
//                 <div className="absolute inset-0 gradient-animate opacity-40" />

//                 {/* Dark premium background with glassmorphism glow */}
//                 <div className="absolute inset-0 z-0">
//                     <div className="absolute top-1/4 -left-64 w-[500px] h-[500px] bg-primary/30 rounded-full blur-[120px] animate-pulse will-change-transform" />
//                     <div className="absolute top-1/2 -right-64 w-[600px] h-[600px] bg-orange-600/20 rounded-full blur-[150px]" style={{ animation: 'float 8s ease-in-out infinite' }} />
//                     <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-primary/20 rounded-full blur-[100px]" />

//                     {/* Noise overlay for texture depth */}
//                     <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }} />

//                     {/* Depth overlay */}
//                     <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/10 to-black/30" />
//                 </div>
//             </div>

//             <div className="container mx-auto px-6 relative z-10">
//                 <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">

//                     {/* Text Content */}
//                     <div className="w-full lg:w-1/2 pt-10 lg:pt-0">
//                         <AnimatedContent
//                             direction="vertical"
//                             distance={40}
//                             duration={0.8}
//                             className="text-white space-y-8"
//                         >
//                             <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md">
//                                 <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
//                                 <span className="text-sm font-medium tracking-wide text-gray-300">New Premium Menu Available</span>
//                             </div>

//                             <h1 className="text-5xl md:text-7xl font-heading leading-[1.1] tracking-tight">
//                                 Crafted for True <br />
//                                 <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-orange-400">
//                                     Food Lovers
//                                 </span>
//                             </h1>

//                             <p className="text-lg md:text-xl text-gray-400 leading-relaxed max-w-xl font-light">
//                                 Experience a symphony of flavors crafted with passion. We blend premium ingredients with modern culinary artistry to deliver unforgettable dining moments.
//                             </p>

//                             <div className="flex flex-col sm:flex-row gap-4 pt-4">
//                                 <a href="#menu" className="group">
//                                     <Button size="lg" className="w-full sm:w-auto h-14 px-8 text-lg font-semibold bg-gradient-to-r from-primary to-orange-500 hover:from-primary/90 hover:to-orange-500/90 shadow-[0_0_30px_rgba(255,165,0,0.3)] hover:shadow-[0_0_40px_rgba(255,165,0,0.5)] transition-all duration-300 border-0">
//                                         View Menu
//                                         <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
//                                     </Button>
//                                 </a>
//                                 <Link to="/book-table" className="group">
//                                     <Button variant="outline" size="lg" className="w-full sm:w-auto h-14 px-8 text-lg font-semibold bg-white/5 border-white/10 hover:bg-white/10 hover:text-yellow-500 text-white backdrop-blur-md transition-all duration-300">
//                                         <CalendarDays className="mr-2 w-5 h-5 text-primary" />
//                                         Book a Table
//                                     </Button>
//                                 </Link>
//                                 {/* <a href="#menu" className="group hidden sm:block">
//                                     <Button variant="ghost" size="lg" className="h-14 px-6 text-gray-300 hover:text-white hover:bg-white/5 transition-all duration-300">
//                                         <UtensilsCrossed className="mr-2 w-5 h-5" />
//                                         View Menu
//                                     </Button>
//                                 </a> */}
//                             </div>

//                             {/* Trust badges / stats */}
//                             <div className="pt-8 flex items-center gap-8 border-t border-white/10">
//                                 <div>
//                                     <p className="text-3xl font-heading text-white">4.9<span className="text-primary text-xl">★</span></p>
//                                     <p className="text-sm text-gray-500">2k+ Reviews</p>
//                                 </div>
//                                 <div className="w-px h-10 bg-white/10" />
//                                 <div>
//                                     <p className="text-3xl font-heading text-white">50<span className="text-primary">+</span></p>
//                                     <p className="text-sm text-gray-500">Signature Dishes</p>
//                                 </div>
//                                 <div className="w-px h-10 hidden sm:block bg-white/10" />
//                                 <div className="hidden sm:block">
//                                     <p className="text-3xl font-heading text-white">100<span className="text-primary">%</span></p>
//                                     <p className="text-sm text-gray-500">Fresh Ingredients</p>
//                                 </div>
//                             </div>
//                         </AnimatedContent>
//                     </div>

//                     {/* 3D Image Content */}
//                     <div className="w-full lg:w-1/2 relative h-[500px] lg:h-[650px] flex items-center justify-center">
//                         {/* Glowing backing for the image */}
//                         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] md:w-[450px] md:h-[450px] bg-gradient-to-tr from-primary/30 to-orange-500/10 rounded-full blur-3xl z-0" />

//                         <AnimatePresence mode="wait">
//                             <motion.div
//                                 key={currentImageIndex}
//                                 initial={{ opacity: 0, scale: 0.95, y: 30 }}
//                                 animate={{
//                                     opacity: 1,
//                                     scale: 1,
//                                     y: [0, -20, 0] // Floating animation
//                                 }}
//                                 exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.5 } }}
//                                 transition={{
//                                     opacity: { duration: 0.8 },
//                                     scale: { duration: 0.8, type: "spring", bounce: 0.4 },
//                                     y: { duration: 6, repeat: Infinity, ease: "easeInOut" }
//                                 }}
//                                 className="relative z-10 w-full max-w-[600px] h-full flex items-center justify-center"
//                             >
//                                 {/* Premium floating object image - using a high-q isolated transparent burger image */}
//                                 <img
//                                     src={HERO_IMAGES[currentImageIndex].url}
//                                     alt={HERO_IMAGES[currentImageIndex].alt}
//                                     className="w-[80%] md:w-full object-cover drop-shadow-[0_30px_30px_rgba(0,0,0,0.6)] rounded-full border-4 border-white/5 shadow-2xl aspect-square"
//                                     style={{
//                                         maskImage: "radial-gradient(circle, black 60%, transparent 100%)",
//                                         WebkitMaskImage: "radial-gradient(circle, black 60%, transparent 100%)"
//                                     }}
//                                 />

//                                 {/* Floating decorative elements representing 3D nature */}
//                                 <motion.div
//                                     animate={{ y: [0, 15, 0], rotate: [0, 10, 0] }}
//                                     transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
//                                     className="absolute top-1/4 -right-4 w-16 h-16 bg-gradient-to-br from-white/20 to-white/5 backdrop-blur-2xl border border-white/30 rounded-2xl flex items-center justify-center shadow-2xl rotate-12 will-change-transform"
//                                 >
//                                     <span className="text-2xl drop-shadow-lg">🌿</span>
//                                 </motion.div>

//                                 <motion.div
//                                     animate={{ y: [0, -20, 0], rotate: [0, -15, 0] }}
//                                     transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
//                                     className="absolute bottom-1/4 -left-8 w-20 h-20 bg-gradient-to-br from-orange-500/20 to-orange-600/10 backdrop-blur-2xl border border-orange-500/30 rounded-full flex items-center justify-center shadow-2xl -rotate-12 will-change-transform"
//                                 >
//                                     <span className="text-3xl drop-shadow-lg">🔥</span>
//                                 </motion.div>

//                                 <motion.div
//                                     animate={{ y: [0, 10, 0], scale: [1, 1.05, 1] }}
//                                     transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
//                                     className="absolute top-10 left-10 px-4 py-2 glass-intense rounded-xl shadow-2xl flex items-center gap-2 will-change-transform"
//                                 >
//                                     {/* <div className="text-primary font-bold">hotest</div> */}
//                                     <div className="text-xs text-gray-300 leading-tight">hotest<br /></div>
//                                     <div className="text-primary font-bold">deals</div>
//                                 </motion.div>
//                             </motion.div>
//                         </AnimatePresence>
//                     </div>

//                 </div>
//             </div>
//         </section>
//     );
// }

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import AnimatedContent from '@/components/common/animated-content';
import { ArrowRight, CalendarDays, Star } from 'lucide-react';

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
        }, 5500);
        return () => clearInterval(interval);
    }, []);

    return (
        <section ref={heroRef} className="relative min-h-[85vh] lg:min-h-[75vh] flex items-center overflow-hidden pt-24 pb-12 md:py-20 bg-white">
            {/* Background Aesthetics */}
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 -left-64 w-87.5 md:w-125 h-87.5 md:h-125 bg-primary/10 rounded-full blur-[100px] animate-pulse will-change-transform" />
                <div className="absolute top-1/4 -right-64 w-100 md:w-150 h-100 md:h-150 bg-orange-200/30 rounded-full blur-[120px]" style={{ animation: 'float 8s ease-in-out infinite' }} />
                <div className="absolute inset-0 opacity-[0.02] mix-blend-multiply" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }} />
            </div>

            <div className="container mx-auto px-4 sm:px-6 relative z-10">
                <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-12">

                    {/* Left Content Column */}
                    <div className="w-full lg:w-1/2 order-2 lg:order-1 text-center lg:text-left">
                        <AnimatedContent
                            direction="vertical"
                            distance={30}
                            duration={0.6}
                            className="text-zinc-900 space-y-5 md:space-y-6"
                        >
                            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 mt-5 rounded-full bg-amber-500 border border-zinc-200/60 backdrop-blur-md shadow-sm">
                                <span className="w-2 h-2 rounded-full bg-primary animate-ping" />
                                <span className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-gray-100 ">New Premium Menu Available</span>
                            </div>

                            <h1 className="text-3xl sm:text-4xl md:text-5xl font-heading leading-[1.15] tracking-tight text-zinc-900">
                                What are you craving  <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-orange-500 to-amber-500">
                                    today?
                                </span>
                            </h1>

                            <p className="text-base md:text-lg text-zinc-600 leading-relaxed max-w-xl mx-auto lg:mx-0 font-light">
                                Experience a symphony of masterfully prepared flavors. We fuse locally-sourced premium ingredients with modern culinary arts to serve an unforgettable story on every plate.
                            </p>

                            {/* Responsive CTA Controls */}
                            <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-3.5 pt-2">
                                <a href="/menu" className="group w-full sm:w-auto">
                                    <Button size="lg" className="w-full sm:w-auto h-12 md:h-14 px-7 text-base font-semibold bg-gradient-to-r from-primary to-orange-500 hover:from-primary/95 hover:to-orange-500/95 shadow-[0_8px_25px_rgba(255,165,0,0.2)] hover:shadow-[0_12px_30px_rgba(255,165,0,0.35)] transition-all duration-300 border-0 text-white rounded-xl">
                                        View Our Menu
                                        <ArrowRight className="ml-2 w-4 h-4 md:w-5 md:h-5 group-hover:translate-x-1.5 transition-transform" />
                                    </Button>
                                </a>
                                <Link to="/book-table" className="w-full sm:w-auto">
                                    <Button variant="outline" size="lg" className="w-full sm:w-auto h-12 md:h-14 px-7 text-base font-semibold bg-zinc-50 border-zinc-200 hover:bg-zinc-100 text-zinc-800 rounded-xl transition-all duration-300 shadow-sm">
                                        <CalendarDays className="mr-2 w-4 h-4 md:w-5 md:h-5 text-primary" />
                                        Book a Table
                                    </Button>
                                </Link>
                            </div>

                            {/* Minimal Proof Metrics */}
                            <div className="pt-6 flex items-center justify-center lg:justify-start gap-6 md:gap-8 border-t border-zinc-200/80">
                                <div>
                                    <p className="text-2xl md:text-3xl font-heading text-zinc-900 flex items-center justify-center lg:justify-start gap-1">
                                        4.9 <Star size={18} className="fill-primary text-primary inline" />
                                    </p>
                                    <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-500 mt-0.5">2k+ Reviews</p>
                                </div>
                                <div className="w-px h-8 bg-zinc-200" />
                                <div>
                                    <p className="text-2xl md:text-3xl font-heading text-zinc-900">50<span className="text-primary font-sans">+</span></p>
                                    <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-500 mt-0.5">Dishes</p>
                                </div>
                                <div className="w-px h-8 bg-zinc-200" />
                                <div>
                                    <p className="text-2xl md:text-3xl font-heading text-zinc-900">100<span className="text-primary font-sans">%</span></p>
                                    <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-500 mt-0.5">Organic</p>
                                </div>
                            </div>
                        </AnimatedContent>
                    </div>

                    {/* Right Interactive Showcase Column */}
                    <div className="w-full lg:w-1/2 order-1 lg:order-2 flex flex-col items-center justify-center relative h-[320px] sm:h-[400px] lg:h-[480px]">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[220px] sm:w-[320px] lg:w-[380px] h-[220px] sm:h-[320px] lg:h-[380px] bg-gradient-to-tr from-primary/15 to-orange-300/10 rounded-full blur-2xl z-0" />

                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentImageIndex}
                                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                                animate={{ opacity: 1, scale: 1, y: [0, -10, 0] }}
                                exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.35 } }}
                                transition={{
                                    opacity: { duration: 0.5 },
                                    scale: { duration: 0.5, type: "spring", bounce: 0.25 },
                                    y: { duration: 5, repeat: Infinity, ease: "easeInOut" }
                                }}
                                className="relative z-10 w-full max-w-[280px] sm:max-w-[380px] lg:max-w-[440px] aspect-square flex items-center justify-center"
                            >
                                <img
                                    src={HERO_IMAGES[currentImageIndex].url}
                                    alt={HERO_IMAGES[currentImageIndex].alt}
                                    className="w-[90%] md:w-full object-cover rounded-full border-4 md:border-8 border-white shadow-[0_20px_50px_-12px_rgba(0,0,0,0.12)] aspect-square"
                                    style={{
                                        maskImage: "radial-gradient(circle, black 65%, transparent 100%)",
                                        WebkitMaskImage: "radial-gradient(circle, black 65%, transparent 100%)"
                                    }}
                                />

                                {/* UI Micro-Badges wrapped for absolute viewport scaling */}
                                <motion.div
                                    animate={{ y: [0, 8, 0], rotate: [0, 6, 0] }}
                                    transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                                    className="absolute top-6 -right-1 w-10 h-10 sm:w-12 sm:h-12 bg-white/90 backdrop-blur-md border border-zinc-200/80 rounded-xl flex items-center justify-center shadow-[0_6px_15px_rgba(0,0,0,0.05)] rotate-6 will-change-transform"
                                >
                                    <span className="text-xl sm:text-2xl drop-shadow-sm">🌿</span>
                                </motion.div>

                                <motion.div
                                    animate={{ y: [0, -10, 0], rotate: [0, -8, 0] }}
                                    transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
                                    className="absolute bottom-6 -left-2 w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-amber-50 to-orange-50 backdrop-blur-md border border-orange-200/60 rounded-full flex items-center justify-center shadow-[0_6px_18px_rgba(0,0,0,0.05)] -rotate-6 will-change-transform"
                                >
                                    <span className="text-xl sm:text-2xl drop-shadow-sm">🔥</span>
                                </motion.div>

                                <motion.div
                                    animate={{ y: [0, 6, 0], scale: [1, 1.02, 1] }}
                                    transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                                    className="absolute top-10 left-2 px-2.5 py-1.5 sm:px-3 sm:py-2 bg-zinc-900/95 backdrop-blur-md rounded-lg sm:rounded-xl shadow-[0_8px_20px_rgba(0,0,0,0.12)] flex items-center gap-1.5 will-change-transform"
                                >
                                    <div className="text-[9px] sm:text-xs text-zinc-300 font-medium leading-tight">Hottest<br /></div>
                                    <div className="text-primary font-bold text-[10px] sm:text-xs tracking-wider uppercase">Deals</div>
                                </motion.div>
                            </motion.div>
                        </AnimatePresence>

                        {/* Pagination Dots */}
                        <div className="absolute -bottom-2 flex items-center gap-2 bg-zinc-100/90 px-3 py-1.5 rounded-full border border-zinc-200/50 backdrop-blur-sm shadow-sm z-20">
                            {HERO_IMAGES.map((_, index) => (
                                <button
                                    key={index}
                                    onClick={() => setCurrentImageIndex(index)}
                                    className="relative h-1.5 rounded-full transition-all duration-300 focus:outline-none"
                                    style={{ width: currentImageIndex === index ? '18px' : '6px' }}
                                    aria-label={`Go to slide ${index + 1}`}
                                >
                                    <span className={`absolute inset-0 rounded-full ${currentImageIndex === index ? 'bg-primary' : 'bg-zinc-300 hover:bg-zinc-400'}`} />
                                </button>
                            ))}
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}