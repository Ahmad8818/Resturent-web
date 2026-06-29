import React from 'react';
import { Utensils } from 'lucide-react';

interface ProductImagePlaceholderProps {
  name: string;
}

export const ProductImagePlaceholder: React.FC<ProductImagePlaceholderProps> = ({ name }) => {
  return (
    <div className="w-full h-full bg-linear-to-br from-gray-100 to-gray-200 flex items-center justify-center">
      <div className="flex flex-col items-center gap-2">
        <Utensils size={40} className="text-gray-400" />
        <span className="text-xs text-gray-500 text-center px-2 line-clamp-2">{name}</span>
      </div>
    </div>
  );
};
