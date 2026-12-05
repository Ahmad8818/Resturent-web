import React from 'react';
import { motion } from 'framer-motion';
import { UseQueryResult } from '@tanstack/react-query';
import type { CategoryListResponse } from '@/services/menu.service';
import { ICategory } from '@/types/menu';
import { useNavigate } from 'react-router-dom';

interface Props {
  categoriesQuery: UseQueryResult<CategoryListResponse>;
}

const CategoriesSection: React.FC<Props> = ({ categoriesQuery }) => {
  const navigate = useNavigate();

  const categories = categoriesQuery.data?.data?.categories || [];

  return (
    <div>
      <h3 className="text-xl font-bold text-gray-900 mb-4">Browse Categories</h3>
      <div className="flex gap-3 overflow-x-auto hide-scrollbar pb-3">
        {categories.length === 0
          ? [...Array(6)].map((_, i) => (
              <div key={i} className="w-40 h-32 bg-gray-100 rounded-xl animate-pulse" />
            ))
          : categories.map((c: ICategory) => (
              <motion.button
                key={c._id}
                whileHover={{ scale: 1.03 }}
                onClick={() => navigate(`/menu?category=${c._id}`)}
                className="shrink-0 w-40 p-3 bg-white rounded-xl shadow-sm hover:shadow-md flex items-center gap-3"
              >
                <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden">
                  {c.image?.url && <img src={c.image.url} alt={c.name} className="w-full h-full object-cover" />}
                </div>
                <div className="text-left">
                  <div className="font-semibold text-sm text-gray-900">{c.name}</div>
                  <div className="text-xs text-gray-500">{c._id ? 'View items' : ''}</div>
                </div>
              </motion.button>
            ))}
      </div>
    </div>
  );
};

export default CategoriesSection;
