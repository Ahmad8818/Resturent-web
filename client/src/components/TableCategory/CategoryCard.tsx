import { motion } from 'framer-motion';
import { Users, DollarSign } from 'lucide-react';
import { CategoryInfo } from '@/utils/reservationFeeLogic';

interface CategoryCardProps {
    category: CategoryInfo;
    isSelected: boolean;
    isSuggested: boolean;
    onSelect: (id: CategoryInfo['id']) => void;
}

export function CategoryCard({ category, isSelected, isSuggested, onSelect }: CategoryCardProps) {
    return (
        <motion.div
            whileHover={{ y: -5 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelect(category.id)}
            className={`cursor-pointer p-6 rounded-3xl border-2 transition-all relative ${isSelected
                ? 'border-primary bg-primary/5 shadow-lg shadow-primary/10'
                : 'border-gray-100 bg-white hover:border-primary/50'
                }`}
        >
            {isSuggested && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-secondary text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    Recommended
                </div>
            )}

            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${isSelected ? 'bg-primary text-secondary' : 'bg-gray-50 text-gray-400'
                }`}>
                <Users size={24} />
            </div>

            <h3 className="text-lg font-bold text-secondary mb-1">{category.name}</h3>
            <p className="text-sm text-gray-500 mb-4">{category.seats} Seats Available</p>

            <div className="flex items-center justify-between mt-auto">
                <div className="flex items-center gap-1 text-primary font-bold">
                    <DollarSign size={16} />
                    <span>{category.reservationFee} Fee</span>
                </div>
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${isSelected ? 'border-primary' : 'border-gray-200'
                    }`}>
                    {isSelected && <div className="w-3 h-3 bg-primary rounded-full" />}
                </div>
            </div>
        </motion.div>
    );
}
