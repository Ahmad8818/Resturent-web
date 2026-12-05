import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, RotateCcw } from 'lucide-react';

interface ErrorStateProps {
  error?: Error | null;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({ error, onRetry }) => {
  const errorMessage = error?.message || 'Something went wrong while loading the menu';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center justify-center py-20 px-4"
    >
      <motion.div
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.4 }}
        className="mb-6"
      >
        <div className="bg-red-100 rounded-full p-6">
          <AlertCircle size={48} className="text-red-600" />
        </div>
      </motion.div>

      <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Oops! Something went wrong</h3>

      <p className="text-gray-600 text-center mb-6 max-w-md">
        {errorMessage}
      </p>

      {onRetry && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onRetry}
          className="inline-flex items-center gap-2 bg-amber-500 text-white font-semibold px-6 py-3 rounded-lg hover:bg-amber-600 transition-colors"
        >
          <RotateCcw size={18} />
          Try Again
        </motion.button>
      )}
    </motion.div>
  );
};
