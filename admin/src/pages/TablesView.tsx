import React, { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BadgeCheck,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Edit3,
  Filter,
  Loader2,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Table2,
  Trash2,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';

import api from '../config/api';
import { tableService } from '../services/tableService';
import { ITable, TableType } from '../types';
import { useAuth } from '../context/AuthContext';

type BranchItem = {
  _id: string;
  name: string;
  description?: string;
  location?: {
    city?: string;
    address?: string;
  };
  totalCapacity?: number;
  isActive?: boolean;
};

type LiveTable = ITable & {
  branchId?: string | { _id: string; name: string; location?: { city?: string } };
  liveStatus?: 'available' | 'booked' | 'reserved' | 'occupied' | 'no_show';
  bookingCount?: number;
  bookings?: Array<{ time: string; name: string }>;
  status?: 'available' | 'reserved' | 'occupied' | 'no_show';
};

type TableFormState = {
  tableNumber: string;
  capacity: string;
  type: TableType;
  branchId: string;
  isActive: boolean;
};

const TABLE_TYPES: TableType[] = ['couple', 'friends', 'family', 'business'];

const resolveBranchId = (value: unknown): string => {
  if (!value) return '';
  if (typeof value === 'string') return value;

  if (typeof value === 'object' && value !== null) {
    const obj = value as { _id?: unknown; id?: unknown };
    if (typeof obj._id === 'string') return obj._id;
    if (typeof obj.id === 'string') return obj.id;
  }

  return '';
};

const getBranchIdValue = (table: LiveTable) => resolveBranchId(table.branchId);

const getBranchName = (table: LiveTable) => {
  if (!table.branchId) return 'Unknown Branch';
  if (typeof table.branchId === 'string') return 'Branch';
  return table.branchId.name || 'Branch';
};

const getBranchCity = (table: LiveTable) => {
  if (!table.branchId || typeof table.branchId === 'string') return '';
  return table.branchId.location?.city || '';
};

const getStatusPill = (isActive: boolean) =>
  isActive
    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
    : 'bg-slate-500/10 text-slate-400 border-slate-500/20';

const getLiveStatusPill = (
  status?: 'available' | 'booked' | 'reserved' | 'occupied' | 'no_show',
) => {
  if (status === 'booked' || status === 'occupied') {
    return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
  }
  if (status === 'reserved') {
    return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
  }
  if (status === 'no_show') {
    return 'bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/20';
  }
  return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
};

const emptyForm = (defaultBranchId = ''): TableFormState => ({
  tableNumber: '',
  capacity: '',
  type: 'friends',
  branchId: defaultBranchId,
  isActive: true,
});

export const TablesView = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBranchId, setSelectedBranchId] = useState<'all' | string>('all');
  const [selectedType, setSelectedType] = useState<'all' | TableType>('all');
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [liveFilter, setLiveFilter] = useState<
    'all' | 'available' | 'booked' | 'reserved' | 'occupied' | 'no_show'
  >('all');
  const [selectedDate, setSelectedDate] = useState(
    () => new Date().toISOString().split('T')[0],
  );

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTable, setEditingTable] = useState<LiveTable | null>(null);
  const [form, setForm] = useState<TableFormState>(emptyForm());

  const storedUser = useMemo(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem('currentUser');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const effectiveUser = user ?? storedUser;
  const isManager = String(effectiveUser?.role || '').toLowerCase() === 'manager';

  const fetchedBranches = useQuery({
    queryKey: ['branches'],
    queryFn: async (): Promise<BranchItem[]> => {
      const response = await api.get('/branches');
      return response.data?.data || [];
    },
  });

  const branches = fetchedBranches.data || [];
  const isBranchesLoading = fetchedBranches.isLoading;

  const managerBranchId = useMemo(() => {
    if (!isManager) return '';
    return resolveBranchId(
      effectiveUser?.branchId ??
        effectiveUser?.branch ??
        effectiveUser?.assignedBranch ??
        effectiveUser?.branchInfo,
    );
  }, [effectiveUser, isManager]);

  const resolvedManagerBranchId = useMemo(() => {
    if (!isManager) return '';
    return managerBranchId || branches[0]?._id || '';
  }, [isManager, managerBranchId, branches]);

  useEffect(() => {
    if (isManager && resolvedManagerBranchId) {
      setSelectedBranchId(resolvedManagerBranchId);
      setForm((prev) => ({ ...prev, branchId: resolvedManagerBranchId }));
    }
  }, [isManager, resolvedManagerBranchId]);

  const branchScopeId =
    isManager
      ? resolvedManagerBranchId || undefined
      : selectedBranchId === 'all'
        ? undefined
        : selectedBranchId;

  const canLoadTables = Boolean(effectiveUser) && (!isManager || Boolean(resolvedManagerBranchId));

  const { data: allTables = [], isLoading: isTablesLoading } = useQuery({
    queryKey: ['tables', 'all', branchScopeId ?? 'all'],
    queryFn: () => tableService.getAllTables(branchScopeId),
    enabled: canLoadTables,
  });

  const { data: liveSnapshot = [], isLoading: isSnapshotLoading } = useQuery({
    queryKey: ['tables', 'status', selectedDate, branchScopeId ?? 'all'],
    queryFn: () => tableService.getTablesWithStatus(selectedDate, branchScopeId),
    refetchInterval: 3 * 60 * 1000,
    enabled: canLoadTables,
  });

  const defaultBranchId = useMemo(() => {
    if (isManager) return resolvedManagerBranchId || '';
    return branches[0]?._id || '';
  }, [branches, isManager, resolvedManagerBranchId]);

  useEffect(() => {
    if (!form.branchId && defaultBranchId) {
      setForm((prev) => ({ ...prev, branchId: defaultBranchId }));
    }
  }, [defaultBranchId, form.branchId]);

  const liveStatusMap = useMemo(() => {
    return new Map(
      liveSnapshot.map((table: any) => [
        table._id,
        {
          liveStatus: (table.status || table.liveStatus) as
            | 'available'
            | 'booked'
            | 'reserved'
            | 'occupied'
            | 'no_show'
            | undefined,
          bookingCount: table.bookings?.length || 0,
        },
      ]),
    );
  }, [liveSnapshot]);

  const mergedTables: LiveTable[] = useMemo(() => {
    return allTables
      .slice()
      .sort((a, b) => a.tableNumber - b.tableNumber)
      .map((table) => {
        const live = liveStatusMap.get(table._id);
        return {
          ...table,
          liveStatus: live?.liveStatus ,
          bookingCount: live?.bookingCount || 0,
        };
      });
  }, [allTables, liveStatusMap]);

  const branchesToDisplay = useMemo(() => {
    if (isManager && resolvedManagerBranchId) {
      return branches.filter((branch) => String(branch._id) === String(resolvedManagerBranchId));
    }
    return branches;
  }, [branches, isManager, resolvedManagerBranchId]);

  const visibleBranchTables = useMemo(() => {
    if (isManager) {
      if (!resolvedManagerBranchId) return [];
      return mergedTables.filter(
        (table) => String(getBranchIdValue(table)) === String(resolvedManagerBranchId),
      );
    }

    if (selectedBranchId === 'all') return mergedTables;

    return mergedTables.filter(
      (table) => String(getBranchIdValue(table)) === String(selectedBranchId),
    );
  }, [mergedTables, selectedBranchId, isManager, resolvedManagerBranchId]);

  const filteredTables = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return visibleBranchTables.filter((table) => {
      const branchName = getBranchName(table).toLowerCase();
      const branchCity = getBranchCity(table).toLowerCase();

      const matchesType = selectedType === 'all' || table.type === selectedType;

      const matchesActive =
        activeFilter === 'all'
          ? true
          : activeFilter === 'active'
            ? table.isActive
            : !table.isActive;

      const currentLiveStatus = table.liveStatus || 'available';
      const matchesLive = liveFilter === 'all' ? true : currentLiveStatus === liveFilter;

      const matchesSearch =
        query === '' ||
        table.tableNumber.toString().includes(query) ||
        table.capacity.toString().includes(query) ||
        table.type.toLowerCase().includes(query) ||
        branchName.includes(query) ||
        branchCity.includes(query);

      return matchesType && matchesActive && matchesLive && matchesSearch;
    });
  }, [visibleBranchTables, searchQuery, selectedType, activeFilter, liveFilter]);

  const branchStats = useMemo(() => {
    return branchesToDisplay.map((branch) => {
      const branchTables = mergedTables.filter(
        (table) => String(getBranchIdValue(table)) === String(branch._id),
      );
      const activeTables = branchTables.filter((table) => table.isActive);
      const bookedTables = branchTables.filter(
        (table) =>
          (table.liveStatus || 'available') === 'booked' ||
          (table.liveStatus || 'available') === 'occupied',
      );

      const usedCapacity = activeTables.reduce((sum, table) => sum + (table.capacity || 0), 0);
      const totalCapacity = branch.totalCapacity || 0;

      return {
        branch,
        totalTables: branchTables.length,
        activeTables: activeTables.length,
        bookedTables: bookedTables.length,
        usedCapacity,
        totalCapacity,
        utilization:
          totalCapacity > 0
            ? Math.min(100, Math.round((usedCapacity / totalCapacity) * 100))
            : 0,
      };
    });
  }, [branchesToDisplay, mergedTables]);

  const overallStats = useMemo(() => {
    const source =
      isManager
        ? visibleBranchTables
        : selectedBranchId === 'all'
          ? mergedTables
          : visibleBranchTables;

    return {
      total: source.length,
      active: source.filter((t) => t.isActive).length,
      inactive: source.filter((t) => !t.isActive).length,
      booked: source.filter(
        (t) =>
          (t.liveStatus || 'available') === 'booked' ||
          (t.liveStatus || 'available') === 'occupied',
      ).length,
      available: source.filter((t) => (t.liveStatus || 'available') === 'available').length,
      seats: source.reduce((sum, table) => sum + (table.capacity || 0), 0),
    };
  }, [mergedTables, selectedBranchId, visibleBranchTables, isManager]);

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingTable(null);
    setForm(emptyForm(defaultBranchId));
  };

  const openCreateModal = () => {
    const branchIdToUse = isManager ? resolvedManagerBranchId : defaultBranchId;

    if (!branchIdToUse) {
      toast.error('Please choose branch first');
      return;
    }

    setEditingTable(null);
    setForm({
      tableNumber: '',
      capacity: '',
      type: 'friends',
      branchId: branchIdToUse,
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (table: LiveTable) => {
    setEditingTable(table);
    setForm({
      tableNumber: String(table.tableNumber),
      capacity: String(table.capacity),
      type: table.type,
      branchId: getBranchIdValue(table) || defaultBranchId,
      isActive: Boolean(table.isActive),
    });
    setIsModalOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const branchIdToUse = isManager ? resolvedManagerBranchId : form.branchId;

      const payload = {
        tableNumber: Number(form.tableNumber),
        capacity: Number(form.capacity),
        type: form.type,
        branchId: branchIdToUse,
        isActive: form.isActive,
      };

      if (!payload.tableNumber || payload.tableNumber < 1) {
        throw new Error('Table number must be greater than 0');
      }

      if (!payload.capacity || payload.capacity < 1) {
        throw new Error('Capacity must be at least 1');
      }

      if (!payload.branchId) {
        throw new Error('Please choose branch first');
      }

      if (editingTable) {
        return tableService.updateTable(editingTable._id, payload as any);
      }

      return tableService.createTable(payload as any);
    },
    onSuccess: async (response: any) => {
      await queryClient.invalidateQueries({ queryKey: ['tables'] });
      toast.success(
        response?.message ||
          (editingTable ? 'Table updated successfully' : 'Table created successfully'),
      );
      closeModal();
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to save table';
      toast.error(message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return tableService.deleteTable(id);
    },
    onSuccess: async (response: any) => {
      await queryClient.invalidateQueries({ queryKey: ['tables'] });
      toast.success(response?.message || 'Table deleted successfully');
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to delete table';
      toast.error(message);
    },
  });

  const seedMutation = useMutation({
    mutationFn: async (branchId?: string) => {
      const branchIdToUse = isManager ? resolvedManagerBranchId : branchId;

      if (!branchIdToUse) {
        throw new Error('Please choose branch first');
      }

      return tableService.seedTables(branchIdToUse);
    },
    onSuccess: async (message) => {
      await queryClient.invalidateQueries({ queryKey: ['tables'] });
      toast.success(message || 'Tables seeded successfully');
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to seed tables';
      toast.error(message);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saveMutation.isPending) return;
    saveMutation.mutate();
  };

  const handleDelete = (table: LiveTable) => {
    if (!window.confirm(`Delete Table ${table.tableNumber}?`)) return;
    deleteMutation.mutate(table._id);
  };

  const handleSeed = () => {
    const branchIdToUse = isManager
      ? resolvedManagerBranchId
      : selectedBranchId === 'all'
        ? defaultBranchId
        : selectedBranchId;

    if (!branchIdToUse) {
      toast.error('Please choose branch first');
      return;
    }

    if (!window.confirm('This will create the default 10 tables for the selected branch. Continue?')) {
      return;
    }

    seedMutation.mutate(branchIdToUse);
  };

  const isBusy =
    isBranchesLoading ||
    isTablesLoading ||
    isSnapshotLoading ||
    saveMutation.isPending ||
    deleteMutation.isPending ||
    seedMutation.isPending;

  const canCreateOrSeed = isManager ? Boolean(resolvedManagerBranchId) : branchesToDisplay.length > 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
              <Table2 className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white tracking-tight">Table Management</h1>
              <p className="text-sm text-gray-400 mt-1">
                Create, edit, and monitor restaurant tables by branch.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleSeed}
            disabled={seedMutation.isPending || !canCreateOrSeed}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl border border-white/10 bg-white/5 text-gray-200 hover:bg-white/10 disabled:opacity-50 transition-all"
          >
            {seedMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <BadgeCheck className="w-4 h-4" />
            )}
            Seed Branch Tables
          </button>

          <button
            onClick={openCreateModal}
            disabled={!canCreateOrSeed}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-indigo-500 text-white hover:bg-indigo-600 disabled:opacity-50 transition-all shadow-lg shadow-indigo-500/20"
          >
            <Plus className="w-4 h-4" />
            Add Table
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <p className="text-xs uppercase tracking-widest text-gray-400">Total Tables</p>
          <p className="text-3xl font-black text-white mt-3">{overallStats.total}</p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <p className="text-xs uppercase tracking-widest text-gray-400">Active</p>
          <p className="text-3xl font-black text-emerald-400 mt-3">{overallStats.active}</p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <p className="text-xs uppercase tracking-widest text-gray-400">Booked on Date</p>
          <p className="text-3xl font-black text-rose-400 mt-3">{overallStats.booked}</p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <p className="text-xs uppercase tracking-widest text-gray-400">Available</p>
          <p className="text-3xl font-black text-cyan-400 mt-3">{overallStats.available}</p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <p className="text-xs uppercase tracking-widest text-gray-400">Total Seats</p>
          <p className="text-3xl font-black text-white mt-3">{overallStats.seats}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {branchStats.slice(0, 3).map(
          ({
            branch,
            totalTables,
            activeTables,
            bookedTables,
            usedCapacity,
            totalCapacity,
            utilization,
          }) => (
            <div key={branch._id} className="rounded-3xl border border-white/10 bg-white/5 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-white font-bold text-lg">{branch.name}</p>
                  <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {branch.location?.city || 'No city set'}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold border border-white/10 text-gray-300">
                  {totalTables} tables
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
                  <p className="text-[10px] text-gray-400 uppercase">Active</p>
                  <p className="text-white font-black mt-1">{activeTables}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
                  <p className="text-[10px] text-gray-400 uppercase">Booked</p>
                  <p className="text-white font-black mt-1">{bookedTables}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
                  <p className="text-[10px] text-gray-400 uppercase">Seats</p>
                  <p className="text-white font-black mt-1">
                    {usedCapacity}/{totalCapacity}
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
                  <span>Utilization</span>
                  <span>{utilization}%</span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full rounded-full bg-indigo-500" style={{ width: `${utilization}%` }} />
                </div>
              </div>
            </div>
          ),
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-4">
        <div className="xl:col-span-2 rounded-3xl border border-white/10 bg-white/5 p-4">
          <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2">
            Search
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-gray-500 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Table number, capacity, type, branch..."
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-black/20 border border-white/10 text-white placeholder:text-gray-500 outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
          <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2">
            Branch
          </label>
          <div className="relative">
            <Building2 className="w-4 h-4 text-gray-500 absolute left-4 top-1/2 -translate-y-1/2" />
            {isManager ? (
              <div className="w-full px-4 py-3 rounded-2xl bg-black/20 border border-white/10 text-white opacity-90">
                {branchesToDisplay[0]?.name || 'Assigned Branch'}
              </div>
            ) : (
              <select
                value={selectedBranchId}
                onChange={(e) => setSelectedBranchId(String(e.target.value))}
                className="w-full pl-11 pr-10 py-3 rounded-2xl bg-black/20 border border-white/10 text-white outline-none focus:border-indigo-500 appearance-none"
              >
                <option value="all">All branches</option>
                {branches.map((branch) => (
                  <option className="text-black/80 font-medium" key={branch._id} value={branch._id}>
                    {branch.name}
                  </option>
                ))}
              </select>
            )}
            {!isManager && (
              <ChevronDown className="w-4 h-4 text-gray-500 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
          <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2">
            Type
          </label>
          <div className="relative">
            <Filter className="w-4 h-4 text-gray-500 absolute left-4 top-1/2 -translate-y-1/2" />
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as 'all' | TableType)}
              className="w-full pl-11 pr-10 py-3 rounded-2xl bg-black/20 border border-white/10 text-white outline-none focus:border-indigo-500 appearance-none"
            >
              <option value="all">All types</option>
              {TABLE_TYPES.map((type) => (
                <option className="text-black/80 font-medium" key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-gray-500 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
          <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2">
            Active
          </label>
          <div className="relative">
            <select
              value={activeFilter}
              onChange={(e) => setActiveFilter(e.target.value as 'all' | 'active' | 'inactive')}
              className="w-full pr-10 py-3 rounded-2xl bg-black/20 border border-white/10 text-white outline-none focus:border-indigo-500 appearance-none"
            >
              <option className="text-black/80 font-medium" value="all">
                All
              </option>
              <option className="text-black/80 font-medium" value="active">
                Active
              </option>
              <option className="text-black/80 font-medium" value="inactive">
                Inactive
              </option>
            </select>
            <ChevronDown className="w-4 h-4 text-gray-500 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
          <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2">
            Live date
          </label>
          <div className="relative">
            <CalendarDays className="w-4 h-4 text-gray-500 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-black/20 border border-white/10 text-white outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="xl:col-span-5 rounded-3xl border border-white/10 bg-white/5 p-4">
          <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2">
            Live status
          </label>
          <div className="flex flex-wrap gap-2">
            {(['all', 'available', 'booked', 'reserved', 'occupied', 'no_show'] as const).map(
              (value) => (
                <button
                  key={value}
                  onClick={() => setLiveFilter(value)}
                  className={`px-4 py-2 rounded-2xl border text-sm font-semibold transition-all ${
                    liveFilter === value
                      ? 'bg-indigo-500 text-white border-indigo-500'
                      : 'bg-black/20 text-gray-300 border-white/10 hover:bg-white/10'
                  }`}
                >
                  {value.charAt(0).toUpperCase() + value.slice(1)}
                </button>
              ),
            )}
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-white/5 overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Tables</h2>
            <p className="text-sm text-gray-400">
              {filteredTables.length} table{filteredTables.length !== 1 ? 's' : ''} shown
              {selectedDate ? ` for ${selectedDate}` : ''}
            </p>
          </div>

          <button
            onClick={() => queryClient.invalidateQueries({ queryKey: ['tables'] })}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 text-gray-300 hover:bg-white/10 transition-all"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>

        {isBusy ? (
          <div className="p-10 flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
          </div>
        ) : filteredTables.length === 0 ? (
          <div className="p-12 text-center">
            <Table2 className="w-14 h-14 mx-auto text-gray-500 mb-4" />
            <h3 className="text-xl font-bold text-white">No tables found</h3>
            <p className="text-sm text-gray-400 mt-2">
              Try changing filters or create a new table.
            </p>
            <button
              onClick={openCreateModal}
              disabled={!canCreateOrSeed}
              className="mt-6 inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-indigo-500 text-white hover:bg-indigo-600 disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              Add First Table
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4 p-5">
            {filteredTables.map((table) => (
              <div
                key={table._id}
                className="rounded-3xl border border-white/10 bg-black/20 p-5 hover:border-indigo-500/30 transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                        <Table2 className="w-5 h-5 text-indigo-400" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-black text-white">Table {table.tableNumber}</h3>
                        <p className="text-xs text-gray-400">
                          {getBranchName(table)}
                          {getBranchCity(table) ? ` · ${getBranchCity(table)}` : ''}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${getStatusPill(
                        Boolean(table.isActive),
                      )}`}
                    >
                      {table.isActive ? 'Active' : 'Inactive'}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${getLiveStatusPill(
                        table.liveStatus,
                      )}`}
                    >
                      {table.liveStatus || 'available'}
                    </span>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                    <p className="text-[10px] uppercase tracking-widest text-gray-400">Capacity</p>
                    <p className="text-white font-black mt-1">{table.capacity} seats</p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                    <p className="text-[10px] uppercase tracking-widest text-gray-400">Type</p>
                    <p className="text-white font-black mt-1 capitalize">{table.type}</p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                    <p className="text-[10px] uppercase tracking-widest text-gray-400">Bookings</p>
                    <p className="text-white font-black mt-1">{table.bookingCount || 0}</p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                    <p className="text-[10px] uppercase tracking-widest text-gray-400">Table ID</p>
                    <p className="text-white font-black mt-1 truncate">{table._id.slice(-6)}</p>
                  </div>
                </div>

                <div className="mt-5 flex gap-2">
                  <button
                    onClick={() => openEditModal(table)}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-2xl bg-white/5 text-gray-200 hover:bg-white/10 border border-white/10 transition-all"
                  >
                    <Edit3 className="w-4 h-4" />
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(table)}
                    className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-2xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/20 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-3xl border border-white/10 bg-[#0B0F19] shadow-2xl">
            <div className="p-6 border-b border-white/10 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-black text-white">
                  {editingTable ? `Edit Table ${editingTable.tableNumber}` : 'Create Table'}
                </h3>
                <p className="text-sm text-gray-400 mt-1">
                  {editingTable
                    ? 'Update table details for the selected branch.'
                    : 'Create a fixed table for a specific branch.'}
                </p>
              </div>
              <button
                onClick={closeModal}
                className="w-10 h-10 rounded-2xl bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition-all"
              >
                <XCircle className="w-5 h-5 mx-auto" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2">
                    Table Number *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.tableNumber}
                    onChange={(e) => setForm((prev) => ({ ...prev, tableNumber: e.target.value }))}
                    className="w-full px-4 py-3 rounded-2xl bg-black/20 border border-white/10 text-white outline-none focus:border-indigo-500"
                    placeholder="e.g. 1"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2">
                    Capacity *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.capacity}
                    onChange={(e) => setForm((prev) => ({ ...prev, capacity: e.target.value }))}
                    className="w-full px-4 py-3 rounded-2xl bg-black/20 border border-white/10 text-white outline-none focus:border-indigo-500"
                    placeholder="e.g. 4"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2">
                    Table Type *
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value as TableType }))}
                    className="w-full px-4 py-3 rounded-2xl bg-black/20 border border-white/10 text-white outline-none focus:border-indigo-500 appearance-none"
                  >
                    {TABLE_TYPES.map((type) => (
                      <option className="text-black/80 font-medium" key={type} value={type}>
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2">
                    Branch *
                  </label>
                  {isManager ? (
                    <div className="w-full px-4 py-3 rounded-2xl bg-black/20 border border-white/10 text-white">
                      {branchesToDisplay[0]?.name || 'Assigned Branch'}
                    </div>
                  ) : (
                    <select
                      value={form.branchId}
                      onChange={(e) => setForm((prev) => ({ ...prev, branchId: e.target.value }))}
                      className="w-full px-4 py-3 rounded-2xl bg-black/20 border border-white/10 text-white outline-none focus:border-indigo-500 appearance-none"
                    >
                      <option value="">Select branch</option>
                      {branches.map((branch) => (
                        <option key={branch._id} value={branch._id}>
                          {branch.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4">
                <div>
                  <p className="text-white font-semibold">Active Table</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Disable this when the table is under maintenance or unavailable.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, isActive: !prev.isActive }))}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border transition-all ${
                    form.isActive
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      : 'bg-slate-500/10 text-slate-400 border-slate-500/20'
                  }`}
                >
                  {form.isActive ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Active
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4" />
                      Inactive
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-5 py-3 rounded-2xl bg-white/5 text-gray-300 hover:bg-white/10 border border-white/10 transition-all"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-indigo-500 text-white hover:bg-indigo-600 disabled:opacity-60 transition-all shadow-lg shadow-indigo-500/20"
                >
                  {saveMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  {editingTable ? 'Update Table' : 'Create Table'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};