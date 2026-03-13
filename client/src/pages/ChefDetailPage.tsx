import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Award, ChefHat, Star, Clock, Instagram, Twitter, Linkedin } from 'lucide-react';
import AnimatedContent from '@/components/common/animated-content';

const CHEFS_DATA: Record<string, {
    name: string;
    role: string;
    specialty: string;
    experience: string;
    awards: string[];
    image: string;
    quote: string;
    bio: string;
    signatureDishes: { name: string; desc: string }[];
}> = {
    'john-anderson': {
        name: 'John Anderson',
        role: 'Executive Head Chef',
        specialty: 'Gourmet Burgers & Prime Steak',
        experience: '15+ Years',
        awards: ['Michelin Star (2020)', 'Best Grill Master 2019', 'Culinary Excellence Award'],
        image: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?q=80&w=1500&auto=format&fit=crop',
        quote: "True perfection isn't just about the recipe; it's about the relentless pursuit of flavor and the absolute respect for the ingredient.",
        bio: `John Anderson has been the cornerstone of our culinary excellence since the very beginning. With over a decade and a half of experience working in some of the most demanding and prestigious kitchens across Europe and the Americas, John brings a level of precision to the grill that is simply unmatched.

        His philosophy centers around the idea that the best dishes come from the best ingredients, treated simply but perfectly. He personally visits our local farm partners weekly to select the prime cuts that will eventually make it to your table.

        When he's not orchestrating the controlled chaos of the dinner rush, John can be found researching historical cooking techniques and finding modern ways to apply fire to food.`,
        signatureDishes: [
            { name: "The Prime Tomahawk", desc: "45-day dry aged bone-in ribeye, smoked sea salt, roasted garlic herb butter." },
            { name: "Truffle Signature Burger", desc: "Wagyu blend, shaved black truffle, aged gruyere, brioche." }
        ]
    },
    'maria-garcia': {
        name: 'Maria Garcia',
        role: 'Culinary Director',
        specialty: 'Authentic Italian & Woods-Fired Pizza',
        experience: '12 Years',
        awards: ['Gambero Rosso Top Pizzeria', 'Global Pizza Champion 2021'],
        image: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?q=80&w=1500&auto=format&fit=crop',
        quote: "Dough is alive. You have to listen to it, feel it, and understand what it needs on any given day.",
        bio: `Born in Naples, Maria brought her family's centuries-old dough starter across the world to build the foundation of our Italian menu. As our Culinary Director, she oversees not just the pizza ovens, but the entire pasta program.

        She spent her early 20s traveling through Italy learning regional pasta techniques from local nonnas, combining rustic authenticity with modern presentation. 

        Maria's wood-fired pizzas are the result of a 72-hour fermentation process, creating a crust that is simultaneously charred, crisp, and incredibly light.`,
        signatureDishes: [
            { name: "Margherita Verace", desc: "San Marzano tomatoes, freshly imported buffalo mozzarella, basil, extra virgin olive oil." },
            { name: "Truffle Mushroom Pappardelle", desc: "Hand-cut pasta, wild mushrooms, pecorino romano, fresh truffle." }
        ]
    },
    'david-chen': {
        name: 'David Chen',
        role: 'Master of Spices',
        specialty: 'Crispy Fried Chicken & Sauces',
        experience: '10 Years',
        awards: ['Street Food Master 2022', 'Innovation in Flavor Award'],
        image: 'https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?q=80&w=1500&auto=format&fit=crop',
        quote: "Spice isn't about heat; it's about warmth, depth, and the architecture of flavor.",
        bio: `David is the architect behind the bold, addictive flavors that define our casual dining menu. With a background in biochemistry turned culinary arts, he approaches recipe development with scientific precision.

        He spent three years cataloging and experimenting with over 200 different spice varieties to create our signature fried chicken rub—a proprietary blend of 14 different ingredients that has won multiple regional awards.

        Beyond just the proteins, David is the mastermind behind every house-made sauce, dressing, and marinade used in the restaurant.`,
        signatureDishes: [
            { name: "Gold Standard Fried Chicken", desc: "24-hour buttermilk brine, 14-spice crispy coating, hot honey drizzle." },
            { name: "Sriracha Maple Wings", desc: "Double-fried crispy wings tossed in our house-fermented chili maple glaze." }
        ]
    },
    'sarah-jenkins': {
        name: 'Sarah Jenkins',
        role: 'Executive Pastry Chef',
        specialty: 'Artisan Desserts & Bakery',
        experience: '8 Years',
        awards: ['Pastry Chef of the Year 2023', 'Chocolate Masters Finalist'],
        image: 'https://images.unsplash.com/photo-1595273670150-bd0c3c392e46?q=80&w=1500&auto=format&fit=crop',
        quote: "Dessert is the final impression. It must not just be sweet, but spectacular.",
        bio: `Sarah is the visionary who ensures your meal ends on an unforgettable note. Trained in classical French pastry techniques but armed with a thoroughly modern aesthetic, she creates desserts that are as beautiful as they are delicious.

        She believes in balancing sweetness with acidity, texture, and unexpected savory notes, moving beyond traditional heavy desserts to create light, vibrant conclusions to your dining experience.

        Her morning team also produces all the artisanal breads, brioche buns, and pizza doughs used throughout the restaurant daily.`,
        signatureDishes: [
            { name: "The Golden Sphere", desc: "Valrhona chocolate dome, hazelnut praline, passion fruit center, warm caramel pour." },
            { name: "Deconstructed Lemon Tart", desc: "Meyer lemon curd, torched meringue, butter shortbread crumble, micro basil." }
        ]
    }
};

export function ChefDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const chef = id ? CHEFS_DATA[id] : null;

    if (!chef) {
        return (
            <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-white flex-col space-y-6">
                <ChefHat size={64} className="text-amber-500 opacity-50 mb-4" />
                <h1 className="text-3xl font-bold" style={{ fontFamily: "'Playfair Display', serif" }}>Chef Not Found</h1>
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
                                    src={chef.image}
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
                                <span className="text-2xl font-bold font-heading">{chef.experience}</span>
                                <span className="text-xs text-gray-400 uppercase tracking-widest mt-1">Experience</span>
                            </div>
                            <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md flex flex-col items-center justify-center text-center hover:bg-white/10 transition-colors">
                                <Star className="text-amber-500 mb-2" size={24} />
                                <span className="text-2xl font-bold font-heading">Master</span>
                                <span className="text-xs text-gray-400 uppercase tracking-widest mt-1">{chef.specialty.split(' ')[0]} Specialist</span>
                            </div>
                        </AnimatedContent>

                        {/* Social Links */}
                        <AnimatedContent direction="vertical" distance={20} delay={0.3} className="flex justify-center gap-4">
                            {[Instagram, Twitter, Linkedin].map((Icon, i) => (
                                <motion.a
                                    key={i}
                                    href="#"
                                    whileHover={{ y: -5, scale: 1.1 }}
                                    className="p-4 bg-white/5 border border-white/10 rounded-full hover:bg-amber-500 hover:text-zinc-950 text-gray-400 transition-colors shadow-lg"
                                >
                                    <Icon size={20} />
                                </motion.a>
                            ))}
                        </AnimatedContent>
                    </div>

                    {/* Right Column: Bio & Details */}
                    <div className="lg:col-span-7 space-y-12 lg:pt-8">

                        <AnimatedContent direction="horizontal" distance={40} delay={0.2}>
                            <div className="relative">
                                <div className="absolute -left-4 -top-4 text-7xl text-amber-500/20 font-serif leading-none">"</div>
                                <p className="text-2xl lg:text-3xl text-amber-500 font-light italic leading-snug" style={{ fontFamily: "'Playfair Display', serif" }}>
                                    {chef.quote}
                                </p>
                            </div>
                        </AnimatedContent>

                        <AnimatedContent direction="horizontal" distance={40} delay={0.3} className="space-y-6">
                            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest border-b border-white/10 pb-4">Biography</h3>
                            <div className="space-y-4 text-gray-300 font-light text-lg leading-relaxed whitespace-pre-line" style={{ fontFamily: "'Inter', sans-serif" }}>
                                {chef.bio}
                            </div>
                        </AnimatedContent>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">
                            <AnimatedContent direction="vertical" distance={30} delay={0.4} className="space-y-6">
                                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest border-b border-white/10 pb-4 flex items-center gap-2">
                                    <ChefHat size={16} /> Signature Dishes
                                </h3>
                                <div className="space-y-6">
                                    {chef.signatureDishes.map((dish, idx) => (
                                        <div key={idx} className="group cursor-default">
                                            <h4 className="text-xl font-bold text-white mb-2 group-hover:text-amber-500 transition-colors" style={{ fontFamily: "'Playfair Display', serif" }}>{dish.name}</h4>
                                            <p className="text-sm text-gray-400 leading-relaxed font-light">{dish.desc}</p>
                                        </div>
                                    ))}
                                </div>
                            </AnimatedContent>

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
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}
