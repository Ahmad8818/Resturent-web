import { motion } from 'framer-motion';
import { Table } from '@/stores/useReservationStore';

interface TableCardProps {
  table: Table;
  isSelected: boolean;
  onSelect: (table: Table) => void;
}

export function TableCard({ table, isSelected, onSelect }: TableCardProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={() => onSelect(table)}
      className={`relative flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all aspect-square cursor-pointer ${
        isSelected
          ? 'border-primary bg-primary/10'
          : 'border-gray-100 bg-white hover:border-primary/30'
      }`}
    >
      <div
        className={`w-12 h-12 rounded-xl flex items-center justify-center mb-2 font-bold text-lg ${
          isSelected ? 'text-secondary' : 'text-gray-600'
        }`}
      >
        T{table.tableNumber}
      </div>

      <p className="text-xs text-gray-500 font-medium">
        {table.capacity} Seats
      </p>

      <div className="absolute -top-2 -left-2 bg-secondary text-gray-200 text-[9px] font-bold px-2 py-1 rounded-md">
        {table.capacity}S
      </div>

      {isSelected && (
        <div className="absolute -top-2 -right-2 bg-primary text-secondary text-[10px] font-bold px-2 py-1 rounded-md shadow">
          Selected
        </div>
      )}
    </motion.div>
  );
}