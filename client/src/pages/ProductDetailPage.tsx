import React, { useEffect, useRef, useState } from 'react';
import { useParams, Navigate, Link } from 'react-router-dom';
import gsap from 'gsap';
import { DUMMY_PRODUCTS } from '@/utils/dummyProducts';
import { useProductStore } from '@/store/productStore';
import { ProductCarousel } from '@/components/ProductDetail/ProductCarousel';
import { ProductInfo } from '@/components/ProductDetail/ProductInfo';
import { IngredientsList } from '@/components/ProductDetail/IngredientsList';
import { ReviewsList } from '@/components/ProductDetail/ReviewsList';
import { WriteReviewForm } from '@/components/ProductDetail/WriteReviewForm';
import { RelatedProducts } from '@/components/ProductDetail/RelatedProducts';
import { ArrowLeft } from 'lucide-react';

export const ProductDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { setSelectedProduct, selectedProduct } = useProductStore();
    const pageRef = useRef<HTMLDivElement>(null);
    const [activeTab, setActiveTab] = useState<'ingredients' | 'reviews' | 'writeReview'>('ingredients');

    const product = DUMMY_PRODUCTS.find((p) => p.id === id);

    useEffect(() => {
        if (product) {
            setSelectedProduct(product);
            window.scrollTo(0, 0);
        }
    }, [id, product, setSelectedProduct]);

    // Use selectedProduct for the UI, fallback to local product only if store hasn't updated yet
    const displayProduct = selectedProduct?.id === id ? selectedProduct : product;

    useEffect(() => {
        if (pageRef.current) {
            gsap.fromTo(pageRef.current,
                { opacity: 0 },
                { opacity: 1, duration: 0.8, ease: 'power2.inOut' }
            );
        }
    }, [id]);

    if (!displayProduct) {
        return <Navigate to="/" replace />;
    }

    return (
        <div ref={pageRef} className="pt-32 pb-20 bg-gray-50 min-h-screen">
            <div className="container mx-auto px-6">
                {/* Back Button */}
                <Link
                    to="/"
                    className="inline-flex items-center gap-2 text-gray-400 hover:text-primary transition-colors mb-8 font-bold group"
                >
                    <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                    Back to Menu
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
                    {/* Left Column: Carousel */}
                    <div>
                        <ProductCarousel images={displayProduct.images} />
                    </div>

                    {/* Right Column: Info Only */}
                    <div>
                        <ProductInfo product={displayProduct} />
                    </div>
                </div>

                {/* Tab Navigation */}
                <div className="mb-20">
                    <div className="flex flex-wrap border-b border-gray-200">
                        <button
                            onClick={() => setActiveTab('ingredients')}
                            className={`py-4 px-6 text-lg font-bold transition-colors border-b-2 outline-none ${activeTab === 'ingredients'
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-gray-400 hover:text-gray-600'
                                }`}
                        >
                            Ingredients
                        </button>
                        <button
                            onClick={() => setActiveTab('reviews')}
                            className={`py-4 px-6 text-lg font-bold transition-colors border-b-2 outline-none ${activeTab === 'reviews'
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-gray-400 hover:text-gray-600'
                                }`}
                        >
                            User Reviews ({displayProduct.reviews.length})
                        </button>
                        <button
                            onClick={() => setActiveTab('writeReview')}
                            className={`py-4 px-6 text-lg font-bold transition-colors border-b-2 outline-none ${activeTab === 'writeReview'
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-gray-400 hover:text-gray-600'
                                }`}
                        >
                            Write a Review
                        </button>
                    </div>

                    {/* Tab Content */}
                    <div className="py-8 min-h-[300px]">
                        {activeTab === 'ingredients' && (
                            <div className="animate-in fade-in duration-500">
                                <IngredientsList ingredients={displayProduct.ingredients} />
                            </div>
                        )}
                        {activeTab === 'reviews' && (
                            <div className="animate-in fade-in duration-500">
                                <ReviewsList reviews={displayProduct.reviews} />
                            </div>
                        )}
                        {activeTab === 'writeReview' && (
                            <div className="animate-in fade-in duration-500 max-w-2xl">
                                <WriteReviewForm productId={displayProduct.id} />
                            </div>
                        )}
                    </div>
                </div>

                <RelatedProducts
                    currentProductId={displayProduct.id}
                    category={displayProduct.category}
                />
            </div>
        </div>
    );
};
