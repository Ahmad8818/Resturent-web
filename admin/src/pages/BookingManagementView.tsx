import React, { useState, useEffect, useContext } from 'react';
import { 
  Grid, Calendar, Users, Clock, AlertCircle, CheckCircle2, 
  ChevronLeft, Plus, LayoutGrid, List, RefreshCw, MoreVertical,
  Edit, Trash2, X
} from 'lucide-react';
import { AppContext } from '../store/AppContext';
import { tableService, ITable, TableStatus } from '../services/tableService';
import { Modal } from '../components/Modal';
import { FormField } from '../components/FormField';
import { Alert } from '../components/Alert';

export const BookingManagementView = () => {
  const { setCurrentView } = useContext(AppContext);
  const [tables, setTables] = useState<ITable[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedTable, setSelectedTable] = useState<ITable | null>(null);

  const fetchTables = async () => {
    try {
      setLoading(true);
      const data = await tableService.getTablesWithStatus(selectedDate);
      setTables(data);
      setError(null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch tables');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
    
    // Auto refresh every 3 minutes as requested
    const interval = setInterval(fetchTables, 180000);
    return () => clearInterval(interval);
  }, [selectedDate]);

  const handleSeed = async () => {
    try {
      await tableService.seedTables();
      fetchTables();
    } catch (err: any) {
      setError('Seeding failed');
    }
  };

  const getStatusColor = (status?: TableStatus) => {
    switch (status) {
      case 'available': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'booked': return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'upcoming': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <button 
            onClick={() => setCurrentView('bookings')}
            className="flex items-center text-gray-400 hover:text-white transition-colors mb-2 text-sm"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Reservations
          </button>
          <h1 className="text-3xl font-bold text-white mb-2">Table Management</h1>
          <p className="text-gray-400">Live overview and management of restaurant floor</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="date" 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="pl-10 pr-4 py-2 bg-[#161B28] border border-white/5 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
            />
          </div>
          
          <div className="flex bg-[#161B28] p-1 rounded-xl border border-white/5">
            <button 
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-gray-200'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-gray-200'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <button 
            onClick={fetchTables}
            className="p-2.5 bg-[#161B28] border border-white/5 rounded-xl text-gray-400 hover:text-white transition-all"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button 
             onClick={() => setModalOpen(true)}
             className="flex items-center px-4 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/25 font-medium"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Table
          </button>
        </div>
      </div>

      {error && <Alert type="error" message={error} />}

      {tables.length === 0 && !loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-[#161B28]/50 rounded-3xl border border-dashed border-white/10">
          <LayoutGrid className="w-16 h-16 text-gray-600 mb-4" />
          <h3 className="text-xl font-medium text-white mb-2">No tables found</h3>
          <p className="text-gray-400 mb-6">Start by adding your first restaurant table or seed default ones.</p>
          <button 
            onClick={handleSeed}
            className="px-6 py-2.5 bg-white text-black rounded-xl font-medium hover:bg-gray-200 transition-all"
          >
            Seed Sample Tables
          </button>
        </div>
      ) : (
        <div className={viewMode === 'grid' 
          ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6"
          : "space-y-4"
        }>
          {tables.map((table) => {
            const hasBookings = table.bookings && table.bookings.length > 0;
            return (
              <div 
                key={table._id}
                className={`group relative overflow-hidden bg-[#161B28]/80 backdrop-blur-xl border rounded-3xl p-6 hover:shadow-2xl transition-all duration-300 ${
                  hasBookings ? 'border-rose-500/20 hover:border-rose-500/40' : 'border-white/5 hover:border-indigo-500/30'
                }`}
              >
                {/* Status Indicator */}
                <div className="absolute top-4 right-4">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getStatusColor(table.status)}`}>
                    {table.status || 'available'}
                  </span>
                </div>

                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                    <LayoutGrid className="w-6 h-6" />
                  </div>
                </div>

                <div className="space-y-1 mb-6">
                  <h3 className="text-xl font-bold text-white">Table {table.tableNumber}</h3>
                  <p className="text-sm text-gray-400 capitalize">{table.type} • {table.capacity} Persons</p>
                </div>

                {hasBookings ? (
                  <div className="space-y-3 pt-4 border-t border-white/5">
                    {table.bookings?.map((b, idx) => (
                      <div key={idx} className="flex items-center justify-between group/booking">
                        <div className="flex items-center">
                          <Clock className="w-3.5 h-3.5 text-rose-400 mr-2" />
                          <span className="text-sm font-medium text-white">{b.time}</span>
                        </div>
                        <span className="text-xs text-gray-500 truncate max-w-[80px]">{b.name}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="pt-4 border-t border-white/5">
                     <p className="text-sm text-emerald-400/60 font-medium">Ready for guests</p>
                  </div>
                )}
                
                {/* Actions Overlay */}
                <div className="absolute inset-0 bg-indigo-600/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Table Modal Placeholder */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setModalOpen(false)} 
        title="Add New Table"
      >
        <div className="space-y-4">
          <FormField label="Table Number" name="tableNumber" placeholder="e.g. 15" />
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Capacity" name="capacity" placeholder="e.g. 4" type="number" />
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Type</label>
              <select className="w-full px-4 py-3 bg-[#0B0F19] border border-white/5 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all">
                <option value="couple">Couple</option>
                <option value="friends">Friends</option>
                <option value="family">Family</option>
                <option value="business">Business</option>
              </select>
            </div>
          </div>
          <div className="pt-4 flex justify-end gap-3">
            <button onClick={() => setModalOpen(false)} className="px-5 py-2.5 text-gray-400 hover:text-white transition-all">Cancel</button>
            <button className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/25">Create Table</button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
