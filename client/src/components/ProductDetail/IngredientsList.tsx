import React from 'react';
import { CheckCircle2 } from 'lucide-react';

interface IngredientsListProps {
    ingredients: string[];
}

export const IngredientsList: React.FC<IngredientsListProps> = ({ ingredients }) => {
    return (
        <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100">
            <h3 className="text-xl font-bold text-secondary mb-6">Ingredients</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {ingredients.map((ingredient, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-50 hover:border-primary/20 transition-colors">
                        <CheckCircle2 size={18} className="text-primary" />
                        <span className="font-medium text-gray-600">{ingredient}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};
