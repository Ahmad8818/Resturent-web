// import { Table, TableCategory } from '@/stores/useReservationStore';
// import { TableCard } from './TableCard';

// interface TableGridProps {
//     tables: Table[];
//     selectedTableId: string | null;
//     selectedCategory: TableCategory | null;
//     onTableSelect: (table: Table) => void;
// }

// export function TableGrid({ tables, selectedTableId, selectedCategory, onTableSelect }: TableGridProps) {
//     // Filter tables by category if selected
//     const filteredTables = selectedCategory
//         ? tables.filter(t => t.type === selectedCategory)
//         : tables;

//     return (
//         <div className="space-y-6">
//             <div className="flex items-center justify-between mb-4">
//                 <h3 className="text-xl font-bold text-secondary">
//                     {selectedCategory ? `${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)} Tables` : 'Restaurant Floor Map'}
//                 </h3>
//                 <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-wider">
//                     <div className="flex items-center gap-1.5">
//                         <div className="w-3 h-3 rounded-full bg-green-500" /> <span>Available</span>
//                     </div>
//                     <div className="flex items-center gap-1.5">
//                         <div className="w-3 h-3 rounded-full bg-red-500" /> <span>Reserved</span>
//                     </div>
//                     <div className="flex items-center gap-1.5">
//                         <div className="w-3 h-3 rounded-full bg-yellow-500" /> <span>Occupied</span>
//                     </div>
//                 </div>
//             </div>

//             <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 p-8 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
//                 {filteredTables.map((table) => (
//                     <TableCard
//                         key={table._id}
//                         table={table}
//                         isSelected={selectedTableId === table._id}
//                         onSelect={onTableSelect}
//                     />
//                 ))}
//             </div>

//             <div className="bg-primary/5 p-4 rounded-2xl border border-primary/10 text-center">
//                 <p className="text-xs font-medium text-secondary">
//                     Select a <span className="text-green-600 font-bold uppercase">Green</span> table to proceed. Tables are subject to 15-minute hold.
//                 </p>
//             </div>
//         </div>
//     );
// }

// note: test code 
import { Table, TableCategory } from '@/stores/useReservationStore';
import { TableCard } from './TableCard';

interface TableGridProps {
  tables: Table[];
  selectedTableId: string | null;
  selectedCategory: TableCategory | null;
  onTableSelect: (table: Table) => void;
}

export function TableGrid({
  tables,
  selectedTableId,
  selectedCategory,
  onTableSelect,
}: TableGridProps) {
  const filteredTables = selectedCategory
    ? tables.filter((t) => t.type === selectedCategory)
    : tables;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-secondary">
          {selectedCategory
            ? `${selectedCategory.charAt(0).toUpperCase()}${selectedCategory.slice(1)} Tables`
            : 'Restaurant Floor Map'}
        </h3>
        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
          <div className="w-3 h-3 rounded-full bg-green-500" />
          <span>Available</span>
        </div>
      </div>

      {filteredTables.length === 0 ? (
        <div className="p-8 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200 text-center">
          <p className="text-gray-500 font-medium">
            No tables available for this date and time.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 p-8 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
          {filteredTables.map((table) => (
            <TableCard
              key={table._id}
              table={table}
              isSelected={selectedTableId === table._id}
              onSelect={onTableSelect}
            />
          ))}
        </div>
      )}
    </div>
  );
}