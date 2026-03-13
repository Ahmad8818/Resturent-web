import { motion } from 'framer-motion';
import { Table, TableStatus } from '@/stores/useReservationStore';

interface TableCardProps {
    table: Table;
    isSelected: boolean;
    onSelect: (table: Table) => void;
}

const statusColors: Record<TableStatus, string> = {
    available: 'bg-green-500',
    reserved: 'bg-red-500',
    occupied: 'bg-yellow-500'
};

export function TableCard({ table, isSelected, onSelect }: TableCardProps) {
    const isAvailable = table.status === 'available';

    return (
        <motion.div
            whileHover={isAvailable ? { scale: 1.05 } : {}}
            whileTap={isAvailable ? { scale: 0.95 } : {}}
            onClick={() => isAvailable && onSelect(table)}
            className={`relative flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all aspect-square ${isSelected
                ? 'border-primary bg-primary/10'
                : isAvailable
                    ? 'border-gray-100 bg-white cursor-pointer hover:border-primary/30'
                    : 'border-gray-50 bg-gray-50 opacity-60 cursor-not-allowed'
                }`}
        >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-2 font-bold text-lg ${isSelected ? 'text-secondary' : 'text-gray-600'
                }`}>
                T{table.id}
            </div>

            <div className="flex items-center gap-1.5 mt-1">
                <div className={`w-2 h-2 rounded-full ${statusColors[table.status]}`} />
                <span className="text-[10px] uppercase font-bold tracking-tighter text-gray-400">
                    {table.status}
                </span>
            </div>

            <div className="absolute -top-2 -right-2 bg-secondary text-gray-300 text-[9px] font-bold px-1.5 py-0.5 rounded-md min-w-[20px] text-center">
                {table.seats}S
            </div>
        </motion.div>
    );
}
