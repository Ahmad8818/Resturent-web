import React from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';

export interface TableColumn<T> {
  key: keyof T;
  label: string;
  render?: (value: any, row: T) => React.ReactNode;
  sortable?: boolean;
  width?: string;
}

interface TableProps<T extends { _id?: string; id?: string }> {
  columns: TableColumn<T>[];
  data: T[];
  onRowClick?: (row: T) => void;
  renderRowActions?: (row: T) => React.ReactNode;
  sortBy?: keyof T;
  sortOrder?: 'asc' | 'desc';
  onSort?: (key: keyof T) => void;
  isLoading?: boolean;
}

export function Table<T extends { _id?: string; id?: string }>({
  columns,
  data,
  onRowClick,
  renderRowActions,
  sortBy,
  sortOrder = 'asc',
  onSort,
  isLoading = false,
}: TableProps<T>) {
  if (isLoading) {
    return (
      <div className="space-y-4 p-6">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-12 bg-white/5 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <p className="text-lg">No data found</p>
        <p className="text-sm mt-1">Try adjusting your filters or create a new entry</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-white/5 sticky top-0 bg-[#0B0F19]/80 backdrop-blur">
            {columns.map((col) => (
              <th
                key={String(col.key)}
                className="px-6 py-4 text-left"
                style={{ width: col.width }}
              >
                <button
                  onClick={() => col.sortable && onSort?.(col.key)}
                  className="flex items-center gap-2 text-sm font-semibold text-gray-300 hover:text-white transition-colors"
                >
                  {col.label}
                  {col.sortable && sortBy === col.key && (
                    sortOrder === 'asc' ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )
                  )}
                </button>
              </th>
            ))}
            {renderRowActions && <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr
              key={row._id || row.id || idx}
              onClick={() => onRowClick?.(row)}
              className="border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer"
            >
              {columns.map((col) => (
                <td key={String(col.key)} className="px-6 py-4" style={{ width: col.width }}>
                  <span className="text-sm text-gray-300">
                    {col.render ? col.render(row[col.key], row) : String(row[col.key] || '-')}
                  </span>
                </td>
              ))}
              {renderRowActions && (
                <td
                  className="px-6 py-4 text-right"
                  onClick={(e) => e.stopPropagation()}
                >
                  {renderRowActions(row)}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
