import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ChefHat, Instagram, Twitter, Linkedin, Loader2, AlertCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import AnimatedContent from '@/components/common/animated-content';
import { getChefs } from '@/config/api';

export function ChefsPage() {
    const navigate = useNavigate();
    const [chefs, setChefs] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchChefs = async () => {
            try {
                setIsLoading(true);
                const response = await getChefs();
                if (response.data.success) {
                    setChefs(response.data.data.chefs);
                }
            } catch (err: any) {
                setError(err.response?.data?.message || 'Failed to fetch culinary masters');
            } finally {
                setIsLoading(false);
            }
        };

        fetchChefs();
    }, []);

    return (
        <div className="bg-zinc-950 min-h-screen text-white pt-24 pb-20">
            {/* Ambient Background */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-orange-500/5 rounded-full blur-[120px]" />
                <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-yellow-500/5 rounded-full blur-[100px]" />
            </div>

            <div className="container mx-auto px-6 relative z-10">
                {/* Header Navigation */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-12 flex items-center justify-between"
                >
                    <Link to="/about" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors group">
                        <div className="p-2 rounded-full bg-white/5 group-hover:bg-white/10 transition-colors">
                            <ArrowLeft size={18} />
                        </div>
                        <span className="font-medium tracking-wide">Back to About</span>
                    </Link>
                </motion.div>

                {/* Page Title */}
                <AnimatedContent direction="vertical" distance={30} className="text-center mb-20">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 mb-6 font-semibold tracking-widest uppercase">
                        <ChefHat size={16} /> Culinary Masters
                    </div>
                    <h1 className="text-5xl md:text-7xl font-bold text-white mb-6" style={{ fontFamily: "'Playfair Display', serif" }}>
                        Meet Our <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">Expert Chefs</span>
                    </h1>
                    <p className="text-xl text-gray-400 max-w-2xl mx-auto font-light">
                        The brilliant minds and passionate hearts behind every extraordinary dish served at our tables.
                    </p>
                </AnimatedContent>

                {/* States: Loading, Error, Empty */}
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <Loader2 className="w-12 h-12 text-amber-500 animate-spin mb-4" />
                        <p className="text-gray-400 animate-pulse">Loading our culinary experts...</p>
                    </div>
                ) : error ? (
                    <div className="flex flex-col items-center justify-center py-20 bg-white/5 rounded-3xl border border-white/10 text-center px-6">
                        <AlertCircle className="w-16 h-16 text-red-500 mb-6" />
                        <h2 className="text-2xl font-bold mb-2">Something went wrong</h2>
                        <p className="text-gray-400 max-w-md">{error}</p>
                    </div>
                ) : chefs.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 bg-white/5 rounded-3xl border border-white/10 text-center px-6">
                        <ChefHat className="w-16 h-16 text-gray-600 mb-6" />
                        <h2 className="text-2xl font-bold mb-2">No Chefs Found</h2>
                        <p className="text-gray-400 max-w-md">Our kitchen is currently preparing something special. Please check back later.</p>
                    </div>
                ) : (
                    /* Chef Grid */
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-14">
                        {chefs.map((chef, idx) => (
                            <AnimatedContent key={chef._id} direction="vertical" distance={40} delay={idx * 0.1}>
                                <motion.div
                                    onClick={() => navigate(`/chefs/${chef._id}`)}
                                    whileHover={{ y: -10, scale: 1.02 }}
                                    className="group cursor-pointer bg-white/5 rounded-[2rem] border border-white/10 overflow-hidden shadow-2xl hover:shadow-[0_20px_50px_rgba(245,158,11,0.15)] hover:border-amber-500/30 transition-all duration-500"
                                >
                                    <div className="flex flex-col xl:flex-row h-full gap-5">
                                        {/* Image Side */}
                                        <div className="w-full xl:w-2/5 h-[300px] xl:h-auto relative overflow-hidden">
                                            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 to-transparent z-10 xl:hidden" />
                                            <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/80 to-transparent z-10 hidden xl:block" />
                                            <img
                                                src={(typeof chef.image === 'object' ? chef.image.url : chef.image) || 'https://images.unsplash.com/photo-1583394838336-acd977736f90?q=80&w=1000&auto=format&fit=crop'}
                                                alt={chef.name}
                                                loading="lazy"
                                                className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                                            />

                                            {/* Floating Socials on Hover */}
                                            <div className="absolute bottom-4 left-4 z-20 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-4 group-hover:translate-y-0">
                                                {chef.socialLinks?.instagram && (
                                                    <a href={chef.socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="p-2 bg-zinc-900/80 backdrop-blur-md rounded-full hover:bg-amber-500 text-white transition-colors" onClick={(e) => e.stopPropagation()}>
                                                        <Instagram size={16} />
                                                    </a>
                                                )}
                                                {chef.socialLinks?.twitter && (
                                                    <a href={chef.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="p-2 bg-zinc-900/80 backdrop-blur-md rounded-full hover:bg-amber-500 text-white transition-colors" onClick={(e) => e.stopPropagation()}>
                                                        <Twitter size={16} />
                                                    </a>
                                                )}
                                                {chef.socialLinks?.linkedin && (
                                                    <a href={chef.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="p-2 bg-zinc-900/80 backdrop-blur-md rounded-full hover:bg-amber-500 text-white transition-colors" onClick={(e) => e.stopPropagation()}>
                                                        <Linkedin size={16} />
                                                    </a>
                                                )}
                                            </div>
                                        </div>

                                        {/* Content Side */}
                                        <div className="w-full xl:w-3/5 p-8 lg:p-10 flex flex-col justify-center relative z-20 xl:-ml-10">
                                            <div className="inline-block px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 text-xs font-bold tracking-widest uppercase mb-4 w-fit">
                                                {chef.role}
                                            </div>
                                            <h2 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
                                                {chef.name}
                                            </h2>
                                            {chef.specialty && (
                                                <p className="text-amber-400 font-medium mb-4 text-sm tracking-wide">
                                                    Specialty: {chef.specialty}
                                                </p>
                                            )}
                                            <p className="text-gray-400 font-light leading-relaxed mb-6 line-clamp-3">
                                                {chef.bio || chef.quote || 'Experienced culinary expert dedicated to providing an exceptional dining experience.'}
                                            </p>

                                            <div className="mt-auto inline-flex items-center text-sm font-bold text-white group-hover:text-amber-400 transition-colors uppercase tracking-widest">
                                                <span className="border-b border-transparent group-hover:border-amber-400 pb-1">View Full Profile</span>
                                                <ArrowLeft className="ml-2 rotate-180 w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            </AnimatedContent>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

