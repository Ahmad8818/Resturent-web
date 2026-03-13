import { motion } from 'framer-motion';
import { ArrowLeft, ChefHat, Instagram, Twitter, Linkedin } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import AnimatedContent from '@/components/common/animated-content';

const CHEFS = [
    {
        id: 'john-anderson',
        name: 'John Anderson',
        role: 'Executive Head Chef',
        specialty: 'Gourmet Burgers & Prime Steak',
        image: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?q=80&w=1000&auto=format&fit=crop',
        desc: 'With over 15 years in Michelin-starred establishments, John brings unparalleled precision to our premium meat selection and grilling techniques.'
    },
    {
        id: 'maria-garcia',
        name: 'Maria Garcia',
        role: 'Culinary Director',
        specialty: 'Authentic Italian & Woods-Fired Pizza',
        image: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?q=80&w=1000&auto=format&fit=crop',
        desc: 'Maria transforms traditional recipes into modern masterpieces. Her secret dough recipe is the foundation of our entire pizza menu.'
    },
    {
        id: 'david-chen',
        name: 'David Chen',
        role: 'Master of Spices',
        specialty: 'Crispy Fried Chicken & Sauces',
        image: 'https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?q=80&w=1000&auto=format&fit=crop',
        desc: 'Renowned for his intricate understanding of flavor profiles, David curates the signature secret rubs and marinades used globally in our dishes.'
    },
    {
        id: 'sarah-jenkins',
        name: 'Sarah Jenkins',
        role: 'Executive Pastry Chef',
        specialty: 'Artisan Desserts & Bakery',
        image: 'https://images.unsplash.com/photo-1595273670150-bd0c3c392e46?q=80&w=1000&auto=format&fit=crop',
        desc: 'Sarah crafts the perfect sweet conclusion to every meal, focusing on delicate, visually stunning European-style pastries with local ingredients.'
    }
];

export function ChefsPage() {
    const navigate = useNavigate();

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

                {/* Chef Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-14">
                    {CHEFS.map((chef, idx) => (
                        <AnimatedContent key={chef.id} direction="vertical" distance={40} delay={idx * 0.1}>
                            <motion.div
                                onClick={() => navigate(`/chefs/${chef.id}`)}
                                whileHover={{ y: -10, scale: 1.02 }}
                                className="group cursor-pointer bg-white/5 rounded-[2rem] border border-white/10 overflow-hidden shadow-2xl hover:shadow-[0_20px_50px_rgba(245,158,11,0.15)] hover:border-amber-500/30 transition-all duration-500"
                            >
                                <div className="flex flex-col xl:flex-row h-full gap-5">
                                    {/* Image Side */}
                                    <div className="w-full xl:w-2/5 h-[300px] xl:h-auto relative overflow-hidden">
                                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 to-transparent z-10 xl:hidden" />
                                        <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/80 to-transparent z-10 hidden xl:block" />
                                        <img
                                            src={chef.image}
                                            alt={chef.name}
                                            loading="lazy"
                                            className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                                        />

                                        {/* Floating Socials on Hover */}
                                        <div className="absolute bottom-4 left-4 z-20 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-4 group-hover:translate-y-0">
                                            {[Instagram, Twitter, Linkedin].map((Icon, i) => (
                                                <div key={i} className="p-2 bg-zinc-900/80 backdrop-blur-md rounded-full hover:bg-amber-500 text-white transition-colors">
                                                    <Icon size={16} />
                                                </div>
                                            ))}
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
                                        <p className="text-amber-400 font-medium mb-4 text-sm tracking-wide">
                                            Specialty: {chef.specialty}
                                        </p>
                                        <p className="text-gray-400 font-light leading-relaxed mb-6 line-clamp-3">
                                            {chef.desc}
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
            </div>
        </div>
    );
}
