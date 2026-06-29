import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ChefHat } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import AnimatedContent from '@/components/common/animated-content';
import { useCart } from '@/hooks/useCart';
import { FloatingCart } from '@/components/menu';

export function AboutPage() {
      const { items: cartItems } = useCart();
    
    return (
        <>
        <div className="bg-zinc-950 min-h-screen text-white pt-24 pb-20">
            {/* Background Effects */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-orange-500/5 rounded-full blur-[150px]" />
                <div className="absolute top-1/2 left-0 w-[600px] h-[600px] bg-amber-500/5 rounded-full blur-[120px]" />
                <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }} />
            </div>

            <div className="container mx-auto px-6 relative z-10">
                {/* Header Navigation */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-12"
                >
                    <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors group">
                        <div className="p-2 rounded-full bg-white/5 group-hover:bg-white/10 transition-colors">
                            <ArrowLeft size={18} />
                        </div>
                        <span className="font-medium tracking-wide">Back to Home</span>
                    </Link>
                </motion.div>

                {/* Hero Banner Section */}
                <AnimatedContent direction="vertical" distance={40} className="mb-24">
                    <div className="relative h-[400px] lg:h-[500px] rounded-[3rem] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 group">
                        <img
                            src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=2000&auto=format&fit=crop"
                            alt="Premium Restaurant Interior"
                            className="w-full h-full object-cover transform scale-105 group-hover:scale-[1.02] transition-transform duration-1000"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />

                        <div className="absolute bottom-0 left-0 right-0 p-10 md:p-16">
                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-500/20 border border-orange-500/30 text-orange-400 mb-6 backdrop-blur-md">
                                <span className="text-sm font-bold tracking-widest uppercase">Our Heritage</span>
                            </div>
                            <h1 className="text-5xl md:text-7xl font-bold text-white mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>
                                Discover Our <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">Story</span>
                            </h1>
                            <p className="text-xl text-gray-300 max-w-2xl font-light">
                                A legacy of culinary perfection, bringing extraordinary flavors to your table since 1998.
                            </p>
                        </div>
                    </div>
                </AnimatedContent>

                {/* Story & Vision Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 mb-32 items-center">
                    <AnimatedContent direction="horizontal" distance={-60} className="space-y-8">
                        <h2 className="text-4xl lg:text-5xl font-bold leading-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
                            Redefining the <br /> Modern <span className="text-amber-500">Dining Experience</span>
                        </h2>

                        <div className="space-y-6 text-gray-300 font-light text-lg leading-relaxed font-sans">
                            <p>
                                What started as a humble family kitchen has grown into a premier culinary destination. Our philosophy is simple: source the absolute finest ingredients, respect the cooking process, and serve every dish with uncompromising passion.
                            </p>
                            <p>
                                We believe that dining is more than just eating—it's an event. From the ambiance of our carefully designed interior to the dramatic presentation of our signature plates, every element is orchestrated to create unforgettable memories.
                            </p>
                            <p>
                                Our master chefs train globally to bring innovative techniques back to our kitchen, ensuring our menu remains at the forefront of modern gastronomy while honoring classic flavor profiles.
                            </p>
                        </div>

                        <div className="pt-6">
                            <Link to="/chefs">
                                <Button size="lg" className="h-14 px-8 text-lg font-semibold bg-white text-zinc-950 hover:bg-gray-200 shadow-[0_0_20px_rgba(255,255,255,0.1)] transition-all hover:scale-105 rounded-xl">
                                    <ChefHat className="mr-2" size={20} /> Meet Our Chefs
                                </Button>
                            </Link>
                        </div>
                    </AnimatedContent>

                    <AnimatedContent direction="horizontal" distance={60} className="relative">
                        <div className="absolute inset-0 bg-amber-500/10 blur-[100px] rounded-full" />
                        <div className="grid grid-cols-2 gap-6 relative z-10">
                            <motion.img
                                whileHover={{ y: -10 }}
                                src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1000&auto=format&fit=crop"
                                className="w-full h-64 object-cover rounded-3xl shadow-2xl mt-12 border border-white/5"
                                alt="Chef cooking"
                            />
                            <motion.img
                                whileHover={{ y: -10 }}
                                src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1000&auto=format&fit=crop"
                                className="w-full h-64 object-cover rounded-3xl shadow-2xl border border-white/5"
                                alt="Gourmet dish"
                            />
                        </div>
                    </AnimatedContent>
                </div>

                {/* Highlights Grid */}
                <div className="mb-32">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-bold mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>
                            Why Choose <span className="text-amber-500">Us</span>
                        </h2>
                        <p className="text-gray-400 max-w-2xl mx-auto">The pillars of our restaurant that ensure an exceptional visit every single time.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[
                            { title: "Fresh Ingredients", icon: "🥬", desc: "Farm-to-table vegetables and premium halal meats sourced daily." },
                            { title: "Expert Chefs", icon: "👨‍🍳", desc: "Award-winning culinary professionals with decades of experience." },
                            { title: "Premium Dining", icon: "✨", desc: "A luxurious, ambient environment perfect for any special occasion." },
                            { title: "Fast Service", icon: "⚡", desc: "Streamlined kitchen operations ensuring your food arrives hot and fast." }
                        ].map((item, i) => (
                            <AnimatedContent key={i} direction="vertical" distance={30} delay={i * 0.1}>
                                <motion.div
                                    whileHover={{ y: -8 }}
                                    className="h-full p-8 rounded-3xl bg-white/5 backdrop-blur-md border border-white/10 hover:border-amber-500/50 transition-colors group"
                                >
                                    <div className="w-16 h-16 rounded-2xl bg-amber-500/10 flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform">
                                        {item.icon}
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-3 tracking-wide">{item.title}</h3>
                                    <p className="text-gray-400 leading-relaxed font-light">{item.desc}</p>
                                </motion.div>
                            </AnimatedContent>
                        ))}
                    </div>
                </div>

                {/* Bottom Info Banner */}
                <AnimatedContent direction="vertical" distance={40}>
                    <div className="rounded-[3rem] bg-gradient-to-r from-amber-500/20 to-orange-600/20 border border-amber-500/30 p-10 lg:p-16 flex flex-col md:flex-row items-center justify-between gap-10 relative overflow-hidden">
                        {/* Decorative glow */}
                        <div className="absolute right-0 top-0 w-64 h-64 bg-amber-500/30 blur-[80px] rounded-full" />

                        <div className="space-y-4 relative z-10">
                            <h2 className="text-3xl lg:text-4xl font-bold text-white" style={{ fontFamily: "'Playfair Display', serif" }}>
                                Ready for an unforgettable meal?
                            </h2>
                            <p className="text-orange-200/80 text-lg">Reserve your table now or order online for delivery.</p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4 relative z-10 w-full md:w-auto">
                            <Link to="/book-table">
                                <Button size="lg" className="w-full h-14 px-8 text-lg font-bold bg-amber-500 hover:bg-amber-400 text-zinc-950 rounded-xl shadow-[0_0_20px_rgba(245,158,11,0.4)]">
                                    Book a Table
                                </Button>
                            </Link>
                            <Link to="/">
                                <Button variant="outline" size="lg" className="w-full h-14 px-8 text-lg font-bold bg-zinc-900/50 hover:bg-zinc-800 text-white border-white/20 rounded-xl backdrop-blur-md">
                                    View Menu
                                </Button>
                            </Link>
                        </div>
                    </div>
                </AnimatedContent>

            </div >
             <AnimatePresence>
        {cartItems.length > 0 && <FloatingCart items={cartItems} />}
      </AnimatePresence>
        </div >

        </>
        
    );
}
