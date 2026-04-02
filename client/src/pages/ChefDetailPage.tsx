import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Award, ChefHat, Star, Clock, Instagram, Twitter, Linkedin, Loader2, AlertCircle } from 'lucide-react';
import AnimatedContent from '@/components/common/animated-content';
import { getChefById } from '@/config/api';

export function ChefDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [chef, setChef] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchChef = async () => {
            if (!id) return;
            try {
                setIsLoading(true);
                const response = await getChefById(id);
                if (response.data.success) {
                    setChef(response.data.data);
                }
            } catch (err: any) {
                setError(err.response?.data?.message || 'Failed to fetch chef details');
            } finally {
                setIsLoading(false);
            }
        };

        fetchChef();
    }, [id]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-white flex-col space-y-6">
                <Loader2 size={64} className="text-amber-500 animate-spin mb-4" />
                <p className="text-gray-400 animate-pulse">Loading culinary master...</p>
            </div>
        );
    }

    if (error || !chef) {
        return (
            <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-white flex-col space-y-6 px-6 text-center">
                {error ? <AlertCircle size={64} className="text-red-500 mb-4" /> : <ChefHat size={64} className="text-amber-500 opacity-50 mb-4" />}
                <h1 className="text-3xl font-bold" style={{ fontFamily: "'Playfair Display', serif" }}>
                    {error ? 'Error Loading Chef' : 'Chef Not Found'}
                </h1>
                <p className="text-gray-400 max-md">{error || 'The culinary expert you are looking for could not be found.'}</p>
                <button
                    onClick={() => navigate('/chefs')}
                    className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl transition-colors"
                >
                    Return to Chefs Directory
                </button>
            </div>
        );
    }

    return (
        <div className="bg-zinc-950 min-h-screen text-white pt-24 pb-20 overflow-hidden">
            {/* Ambient Background */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-amber-500/5 rounded-full blur-[150px]" />
                <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-orange-500/5 rounded-full blur-[120px]" />
            </div>

            <div className="container mx-auto px-6 relative z-10">
                {/* Header Navigation */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="mb-8"
                >
                    <Link to="/chefs" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors group">
                        <div className="p-2 rounded-full bg-white/5 group-hover:bg-white/10 transition-colors">
                            <ArrowLeft size={18} />
                        </div>
                        <span className="font-medium tracking-wide">Back to All Chefs</span>
                    </Link>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">

                    {/* Left Column: Image & Quick Stats */}
                    <div className="lg:col-span-5 space-y-8">
                        <AnimatedContent direction="horizontal" distance={-40}>
                            <div className="relative rounded-[2rem] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 aspect-[4/5] group">
                                <img
                                    src={(typeof chef.image === 'object' ? chef.image.url : chef.image) || 'https://images.unsplash.com/photo-1583394838336-acd977736f90?q=80&w=1500&auto=format&fit=crop'}
                                    alt={chef.name}
                                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-1000"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />

                                <div className="absolute bottom-6 left-6 right-6">
                                    <div className="inline-block px-3 py-1 rounded-full bg-amber-500 border border-amber-400 text-zinc-950 text-xs font-bold tracking-widest uppercase mb-4 shadow-[0_0_15px_rgba(245,158,11,0.5)]">
                                        {chef.role}
                                    </div>
                                    <h1 className="text-4xl lg:text-5xl font-bold text-white mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
                                        {chef.name}
                                    </h1>
                                </div>
                            </div>
                        </AnimatedContent>

                        <AnimatedContent direction="vertical" distance={20} delay={0.2} className="grid grid-cols-2 gap-4">
                            <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md flex flex-col items-center justify-center text-center hover:bg-white/10 transition-colors">
                                <Clock className="text-amber-500 mb-2" size={24} />
                                <span className="text-2xl font-bold font-heading">{chef.experienceYears || '10+'} Years</span>
                                <span className="text-xs text-gray-400 uppercase tracking-widest mt-1">Experience</span>
                            </div>
                            <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md flex flex-col items-center justify-center text-center hover:bg-white/10 transition-colors">
                                <Star className="text-amber-500 mb-2" size={24} />
                                <span className="text-2xl font-bold font-heading">Master</span>
                                <span className="text-xs text-gray-400 uppercase tracking-widest mt-1">{chef.specialty?.split(' ')[0] || 'Culinary'} Specialist</span>
                            </div>
                        </AnimatedContent>

                        {/* Social Links */}
                        <AnimatedContent direction="vertical" distance={20} delay={0.3} className="flex justify-center gap-4">
                            {chef.socialLinks?.instagram && (
                                <motion.a
                                    href={chef.socialLinks.instagram}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    whileHover={{ y: -5, scale: 1.1 }}
                                    className="p-4 bg-white/5 border border-white/10 rounded-full hover:bg-amber-500 hover:text-zinc-950 text-gray-400 transition-colors shadow-lg"
                                >
                                    <Instagram size={20} />
                                </motion.a>
                            )}
                            {chef.socialLinks?.twitter && (
                                <motion.a
                                    href={chef.socialLinks.twitter}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    whileHover={{ y: -5, scale: 1.1 }}
                                    className="p-4 bg-white/5 border border-white/10 rounded-full hover:bg-amber-500 hover:text-zinc-950 text-gray-400 transition-colors shadow-lg"
                                >
                                    <Twitter size={20} />
                                </motion.a>
                            )}
                            {chef.socialLinks?.linkedin && (
                                <motion.a
                                    href={chef.socialLinks.linkedin}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    whileHover={{ y: -5, scale: 1.1 }}
                                    className="p-4 bg-white/5 border border-white/10 rounded-full hover:bg-amber-500 hover:text-zinc-950 text-gray-400 transition-colors shadow-lg"
                                >
                                    <Linkedin size={20} />
                                </motion.a>
                            )}
                        </AnimatedContent>
                    </div>

                    {/* Right Column: Bio & Details */}
                    <div className="lg:col-span-7 space-y-12 lg:pt-8">

                        {(chef.quote || chef.bio) && (
                            <AnimatedContent direction="horizontal" distance={40} delay={0.2}>
                                <div className="relative">
                                    <div className="absolute -left-4 -top-4 text-7xl text-amber-500/20 font-serif leading-none">"</div>
                                    <p className="text-2xl lg:text-3xl text-amber-500 font-light italic leading-snug" style={{ fontFamily: "'Playfair Display', serif" }}>
                                        {chef.quote || `Cooking is an art, but all art requires a foundation of technique and respect for the ingredients.`}
                                    </p>
                                </div>
                            </AnimatedContent>
                        )}

                        {chef.bio && (
                            <AnimatedContent direction="horizontal" distance={40} delay={0.3} className="space-y-6">
                                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest border-b border-white/10 pb-4">Biography</h3>
                                <div className="space-y-4 text-gray-300 font-light text-lg leading-relaxed whitespace-pre-line" style={{ fontFamily: "'Inter', sans-serif" }}>
                                    {chef.bio}
                                </div>
                            </AnimatedContent>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">
                            {chef.signatureDishes && chef.signatureDishes.length > 0 && (
                                <AnimatedContent direction="vertical" distance={30} delay={0.4} className="space-y-6">
                                    <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest border-b border-white/10 pb-4 flex items-center gap-2">
                                        <ChefHat size={16} /> Signature Dishes
                                    </h3>
                                    <div className="space-y-6">
                                        {chef.signatureDishes.map((dish: any, idx: number) => (
                                            <div key={idx} className="group cursor-default">
                                                <h4 className="text-xl font-bold text-white mb-2 group-hover:text-amber-500 transition-colors" style={{ fontFamily: "'Playfair Display', serif" }}>{dish.name}</h4>
                                                <p className="text-sm text-gray-400 leading-relaxed font-light">{dish.description}</p>
                                            </div>
                                        ))}
                                    </div>
                                </AnimatedContent>
                            )}

                            {chef.awards && chef.awards.length > 0 && (
                                <AnimatedContent direction="vertical" distance={30} delay={0.5} className="space-y-6">
                                    <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest border-b border-white/10 pb-4 flex items-center gap-2">
                                        <Award size={16} /> Awards & Accolades
                                    </h3>
                                    <ul className="space-y-4">
                                        {chef.awards.map((award: string, idx: number) => (
                                            <li key={idx} className="flex items-start gap-3">
                                                <div className="mt-1 w-2 h-2 rounded-full bg-amber-500 shrink-0 shadow-[0_0_10px_rgba(245,158,11,0.8)]" />
                                                <span className="text-gray-300 font-medium">{award}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </AnimatedContent>
                            )}
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}
