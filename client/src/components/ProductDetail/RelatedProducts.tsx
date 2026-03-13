import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DUMMY_PRODUCTS } from '@/utils/dummyProducts';
import { ChevronRight, Plus } from 'lucide-react';
import { motion } from 'framer-motion';

gsap.registerPlugin(ScrollTrigger);

interface RelatedProductsProps {
    currentProductId: string;
    category: string;
}

export const RelatedProducts: React.FC<RelatedProductsProps> = ({ currentProductId, category }) => {
    const [displayCount, setDisplayCount] = useState(5);
    const containerRef = useRef<HTMLDivElement>(null);

    const related = DUMMY_PRODUCTS.filter(
        (p) => p.id !== currentProductId && (p.category === category || p.category === 'trending')
    );

    const visibleProducts = related.slice(0, displayCount);

    useEffect(() => {
        if (containerRef.current) {
            const cards = containerRef.current.querySelectorAll('.product-card');
            gsap.fromTo(cards,
                { opacity: 0, y: 30 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.6,
                    stagger: 0.1,
                    ease: 'power2.out',
                    scrollTrigger: {
                        trigger: containerRef.current,
                        start: 'top 80%',
                    }
                }
            );
        }
    }, [visibleProducts]);

    return (
        <div className="space-y-8 py-12 border-t border-gray-100">
            <div className="flex justify-between items-end">
                <div>
                    <h3 className="text-3xl font-heading text-secondary">You Might Also Like</h3>
                    <p className="text-gray-400">Delicious alternatives based on your preference</p>
                </div>
                {displayCount < related.length && (
                    <button
                        onClick={() => setDisplayCount(prev => prev + 5)}
                        className="text-primary font-bold flex items-center gap-1 hover:underline group"
                    >
                        Show More <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                )}
            </div>

            <div ref={containerRef} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                {visibleProducts.map((product) => (
                    <Link
                        key={product.id}
                        to={`/product/${product.id}`}
                        className="product-card group block"
                        onClick={() => window.scrollTo(0, 0)}
                    >
                        <div className="relative aspect-square rounded-3xl overflow-hidden mb-4 shadow-sm group-hover:shadow-xl transition-all duration-500">
                            <img
                                src={product.images[0]}
                                alt={product.name}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                            />
                            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <motion.div
                                    whileHover={{ scale: 1.2 }}
                                    className="bg-primary text-white p-3 rounded-full"
                                >
                                    <Plus size={24} />
                                </motion.div>
                            </div>
                            <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-secondary shadow-sm">
                                ${product.price}
                            </div>
                        </div>
                        <h4 className="font-bold text-secondary group-hover:text-primary transition-colors truncate">
                            {product.name}
                        </h4>
                        <p className="text-[10px] text-gray-400 uppercase tracking-widest">{product.category}</p>
                    </Link>
                ))}
            </div>
        </div>
    );
};
