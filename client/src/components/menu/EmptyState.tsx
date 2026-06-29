import React from 'react';
import { motion } from 'framer-motion';
import { FolderOpen, RotateCcw } from 'lucide-react';

interface EmptyStateProps {
  hasActiveFilters?: boolean;
  onResetFilters?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  hasActiveFilters = false,
  onResetFilters,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center justify-center py-20"
    >
      <motion.div
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.4 }}
        className="mb-6"
      >
        <div className="bg-amber-100 rounded-full p-6">
          <FolderOpen size={48} className="text-amber-600" />
        </div>
      </motion.div>

      <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">No dishes found</h3>

      {hasActiveFilters ? (
        <>
          <p className="text-gray-600 text-center mb-6 max-w-md">
            We couldn't find any dishes matching your criteria. Try adjusting your filters or search query.
          </p>
          {onResetFilters && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onResetFilters}
              className="inline-flex items-center gap-2 bg-amber-500 text-white font-semibold px-6 py-3 rounded-lg hover:bg-amber-600 transition-colors"
            >
              <RotateCcw size={18} />
              Reset Filters
            </motion.button>
          )}
        </>
      ) : (
        <p className="text-gray-600 text-center mb-6 max-w-md">
          Our menu is currently unavailable. Please try again later.
        </p>
      )}
    </motion.div>
  );
};
