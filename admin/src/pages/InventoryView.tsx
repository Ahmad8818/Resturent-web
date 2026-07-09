import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  AlertTriangle,
  RefreshCw,
  Trash2,
  Edit,
  Package,
  ChevronDown,
  ChevronUp,
  CalendarDays,
  TimerReset,
  CircleAlert,
  BadgeAlert,
} from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import { Modal } from '../components/Modal';
import { FormField } from '../components/FormField';
import { Alert } from '../components/Alert';
import { useInventory } from '../hooks/inventory';
import inventoryService, {
  AddInventoryItemInput,
} from '../services/inventoryService';
import { IInventoryItem, IStockBatch } from '../types';
import toast from 'react-hot-toast';

type InventoryRow = IInventoryItem & {
  totalStock?: number;
  expiringBatches?: IStockBatch[];
};

type BatchFilter = 'ACTIVE' | 'EXPIRED' | 'DEPLETED' | 'DELETED' | 'ALL';

const formatDate = (date?: string | Date) => {
  if (!date) return '—';
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleDateString();
};

const formatDateTime = (date?: string | Date) => {
  if (!date) return '—';
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleString();
};

const getBatchStatusTone = (batch: IStockBatch) => {
  if (batch.isDeleted) return 'bg-slate-500/10 text-slate-300 border-slate-500/20';
  if (batch.status === 'EXPIRED') return 'bg-rose-500/10 text-rose-300 border-rose-500/20';
  if (batch.status === 'DEPLETED' || batch.remainingQty <= 0) return 'bg-gray-500/10 text-gray-300 border-gray-500/20';
  if (batch.expiryDate && new Date(batch.expiryDate).getTime() - Date.now() <= 3 * 24 * 60 * 60 * 1000) {
    return 'bg-amber-500/10 text-amber-300 border-amber-500/20';
  }
  return 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20';
};

const getVisibleBatches = (batches: IStockBatch[] = [], filter: BatchFilter) => {
  switch (filter) {
    case 'ACTIVE':
      return batches.filter(
        (batch) =>
          !batch.isDeleted &&
          batch.status === 'ACTIVE' &&
          batch.remainingQty > 0,
      );

    case 'EXPIRED':
      return batches.filter((batch) => batch.status === 'EXPIRED' && !batch.isDeleted);

    case 'DEPLETED':
      return batches.filter(
        (batch) =>
          (batch.status === 'DEPLETED' || batch.remainingQty <= 0) &&
          !batch.isDeleted,
      );

    case 'DELETED':
      return batches.filter((batch) => batch.isDeleted);

    case 'ALL':
    default:
      return batches;
  }
};

export const InventoryView = () => {
  const [expiringItems, setExpiringItems] = useState<InventoryRow[]>([]);
  const [isExpiringLoading, setIsExpiringLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [batchFilter, setBatchFilter] = useState<BatchFilter>('ACTIVE');

  // Fetch inventory using hook
  const { data: items = [], isLoading, error: hookError, refetch: refetchInventory } = useInventory();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isRestockModalOpen, setIsRestockModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryRow | null>(null);

  const [newItemData, setNewItemData] = useState<AddInventoryItemInput>({
    name: '',
    sku: '',
    quantity: 0,
    unit: 'kg',
    minThreshold: 0,
    costPerUnit: 0,
  });

  const [editItemData, setEditItemData] = useState<Partial<InventoryRow>>({});
  const [restockData, setRestockData] = useState({
    addedQuantity: 0,
    inputUnit: 'kg' as AddInventoryItemInput['unit'],
    costPrice: 0,
    supplier: '',
    invoiceId: '',
    expiryDate: '',
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  const fetchInventory = async () => {
    await refetchInventory();
  };

  const fetchExpiring = async () => {
    try {
      setIsExpiringLoading(true);
      const data = await inventoryService.getExpiringItems(7);
      setExpiringItems(data as InventoryRow[]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsExpiringLoading(false);
    }
  };

  useEffect(() => {
    fetchExpiring();
  }, []);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});

    const errors: Record<string, string> = {};
    if (!newItemData.name.trim()) errors.name = 'Item name is required';
    if (!newItemData.sku.trim()) errors.sku = 'SKU is required';
    if (newItemData.quantity < 0) errors.quantity = 'Quantity cannot be negative';
    if (!newItemData.unit.trim()) errors.unit = 'Unit is required';
    if (newItemData.minThreshold < 0) errors.minThreshold = 'Minimum threshold cannot be negative';
    if (newItemData.costPerUnit < 0) errors.costPerUnit = 'Cost per unit cannot be negative';

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      setIsSaving(true);
      await inventoryService.addInventoryItem(newItemData);
      toast.success('Inventory item added successfully');
      setIsAddModalOpen(false);
      setNewItemData({ name: '', sku: '', quantity: 0, unit: 'kg', minThreshold: 0, costPerUnit: 0 });
      await fetchInventory();
      await fetchExpiring();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to add inventory item');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRestockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    if (restockData.addedQuantity <= 0) {
      toast.error('Restock quantity must be greater than 0');
      return;
    }

    try {
      setIsSaving(true);
      await inventoryService.restockItemBatch({
        productId: selectedItem._id,
        quantity: restockData.addedQuantity,
        costPrice: restockData.costPrice,
        supplier: restockData.supplier,
        invoiceId: restockData.invoiceId,
        inputUnit: restockData.inputUnit,
        expiryDate: restockData.expiryDate || undefined,
      });
      toast.success(`Successfully restocked ${selectedItem.name}`);
      setIsRestockModalOpen(false);
      setRestockData({
        addedQuantity: 0,
        inputUnit: selectedItem.unit as AddInventoryItemInput['unit'],
        costPrice: 0,
        supplier: '',
        invoiceId: '',
        expiryDate: '',
      });
      await fetchInventory();
      await fetchExpiring();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to restock item');
    } finally {
      setIsSaving(false);
    }
  };

  const openRestock = (item: InventoryRow) => {
    setSelectedItem(item);
    setRestockData({
      addedQuantity: 0,
      inputUnit: item.unit as AddInventoryItemInput['unit'],
      costPrice: item.costPerUnit || 0,
      supplier: '',
      invoiceId: '',
      expiryDate: '',
    });
    setIsRestockModalOpen(true);
  };

  const openEdit = (item: InventoryRow) => {
    setSelectedItem(item);
    setEditItemData({
      name: item.name,
      sku: item.sku,
      quantity: item.quantity,
      unit: item.unit,
      minThreshold: item.minThreshold,
      costPerUnit: item.costPerUnit,
    });
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    try {
      setIsSaving(true);
      await inventoryService.updateInventoryItem(selectedItem._id, editItemData);
      toast.success('Inventory item updated successfully');
      setIsEditModalOpen(false);
      await fetchInventory();
      await fetchExpiring();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update item');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteItem = async (item: InventoryRow) => {
    if (!window.confirm(`Are you sure you want to delete ${item.name}?`)) return;
    try {
      setIsSaving(true);
      await inventoryService.deleteInventoryItem(item._id);
      toast.success('Inventory item deleted successfully');
      await fetchInventory();
      await fetchExpiring();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to delete item');
    } finally {
      setIsSaving(false);
    }
  };

  const handleExpireBatch = async (batchId: string) => {
    if (!window.confirm('Expire this batch now?')) return;
    try {
      setIsSaving(true);
      await inventoryService.expireBatch(batchId);
      toast.success('Batch expired successfully');
      await fetchInventory();
      await fetchExpiring();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to expire batch');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteBatch = async (batchId: string) => {
    if (!window.confirm('Delete this batch? This only works when remainingQty is 0.')) return;
    try {
      setIsSaving(true);
      await inventoryService.deleteBatch(batchId);
      toast.success('Batch deleted successfully');
      await fetchInventory();
      await fetchExpiring();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to delete batch');
    } finally {
      setIsSaving(false);
    }
  };

  const filteredItems = useMemo(
    () =>
      items.filter(
        (item) =>
          item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.sku.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [items, searchQuery],
  );

  const lowStockItems = items.filter((item) => item.quantity <= item.minThreshold);
  const expiringSoonCount = expiringItems.reduce((sum, item) => sum + (item.expiringBatches?.length || 0), 0);
const getWeightedAverageCost = (batches:any) => {
  // Only look at active, non-deleted batches with stock
  const activeBatches = batches.filter((b:any) => b.status === 'ACTIVE' && !b.isDeleted);
  
  let totalCost = 0;
  let totalQty = 0;

  activeBatches.forEach((batch:any) => {
    totalCost += (batch.remainingQty * batch.costPrice);
    totalQty += batch.remainingQty;
  });

  return totalQty > 0 ? (totalCost / totalQty) : 0;
};
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Inventory Management</h1>
          <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
            <span className="inline-block w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            Track ingredients, adjust stock, and manage expiry batches.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              setIsAddModalOpen(true);
              setFormErrors({});
            }}
            className="flex items-center px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white rounded-xl shadow-lg transition-all duration-200"
          >
            <Plus className="w-4 h-4 mr-2" /> Add Item
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <GlassCard className="p-5 flex items-center justify-between border-white/5 bg-white/[0.02]">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Ingredients</p>
            <p className="text-3xl font-bold text-white mt-1">{items.length}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20">
            <Package className="w-6 h-6" />
          </div>
        </GlassCard>

        <GlassCard className="p-5 flex items-center justify-between border-white/5 bg-white/[0.02]">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Low Stock Warnings</p>
            <p className="text-3xl font-bold text-amber-500 mt-1">{lowStockItems.length}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 border border-amber-500/20">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </GlassCard>

        <GlassCard className="p-5 flex items-center justify-between border-white/5 bg-white/[0.02]">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Expiring Soon</p>
            <p className="text-3xl font-bold text-rose-500 mt-1">{expiringSoonCount}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-400 border border-rose-500/20">
            <CalendarDays className="w-6 h-6" />
          </div>
        </GlassCard>

        <GlassCard className="p-5 flex items-center justify-between border-white/5 bg-white/[0.02]">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Out of Stock</p>
            <p className="text-3xl font-bold text-rose-500 mt-1">{items.filter((item) => item.quantity <= 0).length}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-400 border border-rose-500/20">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </GlassCard>
      </div>

      {error && <Alert type="error" message={error} />}

      <GlassCard className="p-4 flex flex-col md:flex-row gap-4 justify-between items-center border-white/5 bg-white/[0.02]">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search ingredients..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#111827] border border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        <div className="flex items-center gap-3">
          <select
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value as BatchFilter)}
            className="bg-[#111827] border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors"
          >
            <option value="ACTIVE">Active</option>
            <option value="EXPIRED">Expired</option>
            <option value="DEPLETED">Depleted</option>
            <option value="DELETED">Deleted</option>
            <option value="ALL">All</option>
          </select>

          <div className="text-xs text-gray-400">
            Showing {filteredItems.length} of {items.length} items
          </div>
        </div>
      </GlassCard>

      {isLoading || isExpiringLoading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <GlassCard key={i} className="h-16 animate-pulse bg-white/5 border-none">
              <div />
            </GlassCard>
          ))}
        </div>
      ) : filteredItems.length > 0 ? (
        <GlassCard className="overflow-hidden border-white/5 bg-white/[0.01]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-gray-400 text-xs font-semibold uppercase tracking-wider">
                  <th className="px-4 py-4 w-10"></th>
                  <th className="px-6 py-4">Ingredient Name</th>
                  <th className="px-6 py-4">SKU</th>
                  <th className="px-6 py-4">Total Stock</th>
                  <th className="px-6 py-4">Unit</th>
                  <th className="px-6 py-4">Min Threshold</th>
                  <th className="px-6 py-4">Cost/Unit</th>
                  <th className="px-6 py-4 text-center">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {filteredItems.map((item) => {
                  const isLow = item.quantity <= item.minThreshold;
                  const isOut = item.quantity <= 0;
                  const expanded = expandedRow === item._id;
                  const batches = getVisibleBatches(item.stockBatches || [], batchFilter);

                  return (
                    <React.Fragment key={item._id}>
                      <tr className="hover:bg-white/[0.02] transition-colors">
                        <td className="px-4 py-4">
                          <button
                            onClick={() => setExpandedRow(expanded ? null : item._id)}
                            className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300"
                          >
                            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                        </td>
                        <td className="px-6 py-4 font-semibold text-white">{item.name}</td>
                        <td className="px-6 py-4 text-gray-400 font-mono">{item.sku}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`font-mono text-base font-bold ${
                              isOut ? 'text-rose-500' : isLow ? 'text-amber-500' : 'text-emerald-400'
                            }`}
                          >
                            {(item.totalStock ?? item.quantity).toFixed(2)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-400 font-medium">{item.unit}</td>
                        <td className="px-6 py-4 text-gray-400 font-mono">{item.minThreshold}</td>
                        {/* <td className="px-6 py-4 text-gray-400 font-mono">₨{item.costPerUnit?.toFixed(2) ?? '0.00'}</td> */}
                        <td className="px-6 py-4 text-gray-400 font-mono">
  ₨{getWeightedAverageCost(item.stockBatches || []).toFixed(2)}
</td>
                        <td className="px-6 py-4">
                          <div className="flex justify-center">
                            {isOut ? (
                              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                                Out of Stock
                              </span>
                            ) : isLow ? (
                              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                                Low Stock
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                Healthy
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => openRestock(item)}
                              title="Restock batch"
                              className="inline-flex items-center px-2 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 text-indigo-400 hover:text-indigo-300 rounded-lg text-xs font-medium transition-colors"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => openEdit(item)}
                              title="Edit"
                              className="inline-flex items-center px-2 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 text-blue-400 hover:text-blue-300 rounded-lg text-xs font-medium transition-colors"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteItem(item)}
                              title="Delete"
                              className="inline-flex items-center px-2 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 hover:text-rose-300 rounded-lg text-xs font-medium transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {expanded && (
                        <tr className="bg-white/[0.015]">
                          <td colSpan={9} className="px-6 py-5">
                            <div className="space-y-4">
                              <div className="flex items-center justify-between">
                                <h4 className="text-sm font-semibold text-white uppercase tracking-wider">
                                  Batch Details
                                </h4>
                                <span className="text-xs text-gray-400">{batches.length} batch(es)</span>
                              </div>

                              {batches.length === 0 ? (
                                <div className="text-sm text-gray-500">No matching batch data for this filter.</div>
                              ) : (
                                <div className="grid gap-3">
                                  {batches.map((batch) => (
                                    <div
                                      key={batch._id}
                                      className="rounded-2xl border border-white/10 bg-[#0B0F19] p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
                                    >
                                      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 text-sm flex-1">
                                        <div>
                                          <p className="text-xs text-gray-400 uppercase tracking-widest">Quantity</p>
                                          <p className="text-white font-semibold">{batch.quantity}</p>
                                        </div>
                                        <div>
                                          <p className="text-xs text-gray-400 uppercase tracking-widest">Remaining</p>
                                          <p className="text-white font-semibold">{batch.remainingQty}</p>
                                        </div>
                                        <div>
                                          <p className="text-xs text-gray-400 uppercase tracking-widest">Cost Price</p>
                                          <p className="text-white font-semibold">₨{batch.costPrice.toFixed(2)}</p>
                                        </div>
                                        <div>
                                          <p className="text-xs text-gray-400 uppercase tracking-widest">Expiry</p>
                                          <p className={`font-semibold ${batch.expiryDate ? 'text-white' : 'text-gray-500'}`}>
                                            {formatDate(batch.expiryDate)}
                                          </p>
                                        </div>
                                        <div>
                                          <p className="text-xs text-gray-400 uppercase tracking-widest">Status</p>
                                          <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold border ${getBatchStatusTone(batch)}`}>
                                            {batch.isDeleted ? 'Deleted' : batch.status}
                                          </span>
                                        </div>
                                      </div>

                                      <div className="flex gap-2 lg:justify-end">
                                        <button
                                          onClick={() => handleExpireBatch(batch._id)}
                                          className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-300 text-xs font-semibold transition-colors"
                                        >
                                          <TimerReset className="w-4 h-4" />
                                          Expire Batch
                                        </button>
                                        <button
                                          onClick={() => handleDeleteBatch(batch._id)}
                                          className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-300 text-xs font-semibold transition-colors"
                                        >
                                          <Trash2 className="w-4 h-4" />
                                          Delete Batch
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </GlassCard>
      ) : (
        <GlassCard className="p-12 text-center border-white/5 bg-white/[0.01]">
          <p className="text-gray-400">No inventory items found. Add some ingredients to get started!</p>
        </GlassCard>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <GlassCard className="p-5 border-white/5 bg-white/[0.02]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Expiring Soon</p>
              <h3 className="text-lg font-bold text-white">Next 7 Days</h3>
            </div>
            <BadgeAlert className="w-5 h-5 text-rose-400" />
          </div>
          {expiringItems.length === 0 ? (
            <p className="text-sm text-gray-500">No active batches expiring in the next 7 days.</p>
          ) : (
            <div className="space-y-3">
              {expiringItems.map((item) => (
                <div key={item._id} className="rounded-2xl border border-white/10 bg-[#0B0F19] p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-white">{item.name}</p>
                      <p className="text-xs text-gray-400">{item.sku}</p>
                    </div>
                    <span className="text-xs text-rose-300 font-semibold">
                      {item.expiringBatches?.length || 0} batch(es)
                    </span>
                  </div>
                  <div className="mt-3 space-y-2">
                    {item.expiringBatches?.map((batch) => (
                      <div key={batch._id} className="flex items-center justify-between text-xs text-gray-300">
                        <span>Remaining {batch.remainingQty}</span>
                        <span>{formatDate(batch.expiryDate)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        <GlassCard className="p-5 border-white/5 bg-white/[0.02]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Batch Notes</p>
              <h3 className="text-lg font-bold text-white">Expiry Workflow</h3>
            </div>
            <CircleAlert className="w-5 h-5 text-amber-400" />
          </div>
          <ul className="space-y-2 text-sm text-gray-400 list-disc pl-5">
            <li>Restock batches can include an optional expiry date.</li>
            <li>FEFO consumes the earliest-expiring active batch first.</li>
            <li>Expired batches are auto-marked and logged to wastage by cron.</li>
            <li>Soft-delete is blocked until the batch remaining quantity reaches zero.</li>
          </ul>
        </GlassCard>
      </div>

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Inventory Item"
        size="md"
        onSubmit={handleAddSubmit}
        submitLabel="Create Item"
        isLoading={isSaving}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Ingredient Name"
              name="name"
              value={newItemData.name}
              onChange={(e) => setNewItemData({ ...newItemData, name: e.target.value })}
              placeholder="e.g., Chicken Breast"
              required
              error={formErrors.name}
            />
            <FormField
              label="SKU Code"
              name="sku"
              value={newItemData.sku}
              onChange={(e) => setNewItemData({ ...newItemData, sku: e.target.value })}
              placeholder="e.g., CHICK-100"
              required
              error={formErrors.sku}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Initial Quantity"
              name="quantity"
              type="number"
              step="0.01"
              value={newItemData.quantity.toString()}
              onChange={(e) => setNewItemData({ ...newItemData, quantity: parseFloat(e.target.value) || 0 })}
              required
              error={formErrors.quantity}
            />
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Unit</label>
              <select
                value={newItemData.unit}
                onChange={(e) =>
                  setNewItemData({
                    ...newItemData,
                    unit: e.target.value as AddInventoryItemInput['unit'],
                  })
                }
                className="w-full bg-[#111827] border border-white/10 rounded-xl py-2 px-4 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors h-[42px]"
              >
                <option value="kg">kg (Kilogram)</option>
                <option value="g">g (Gram)</option>
                <option value="l">l (Liter)</option>
                <option value="ml">ml (Milliliter)</option>
                <option value="piece">piece (Piece)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Min Threshold (Alert Level)"
              name="minThreshold"
              type="number"
              step="0.01"
              value={newItemData.minThreshold.toString()}
              onChange={(e) => setNewItemData({ ...newItemData, minThreshold: parseFloat(e.target.value) || 0 })}
              required
              error={formErrors.minThreshold}
            />
            <FormField
              label="Cost per Unit (₨)"
              name="costPerUnit"
              type="number"
              step="0.01"
              value={newItemData.costPerUnit.toString()}
              onChange={(e) => setNewItemData({ ...newItemData, costPerUnit: parseFloat(e.target.value) || 0 })}
              required
              error={formErrors.costPerUnit}
            />
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={isRestockModalOpen}
        onClose={() => setIsRestockModalOpen(false)}
        title={selectedItem ? `Restock ${selectedItem.name}` : 'Restock Item'}
        size="md"
        onSubmit={handleRestockSubmit}
        submitLabel="Apply FEFO Restock"
        isLoading={isSaving}
      >
        <div className="space-y-4">
          {selectedItem && (
            <div className="p-4 bg-white/5 rounded-xl border border-white/10 text-sm space-y-1">
              <div className="flex justify-between">
                <span className="text-gray-400">Current Stock:</span>
                <span className="font-semibold text-white">
                  {selectedItem.quantity} {selectedItem.unit}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Alert Level:</span>
                <span className="font-semibold text-amber-400">
                  {selectedItem.minThreshold} {selectedItem.unit}
                </span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Added Quantity"
              name="addedQuantity"
              type="number"
              step="0.01"
              value={restockData.addedQuantity.toString()}
              onChange={(e) => setRestockData({ ...restockData, addedQuantity: parseFloat(e.target.value) || 0 })}
              required
            />
            <FormField
              label="Cost Price (per unit)"
              name="costPrice"
              type="number"
              step="0.01"
              value={restockData.costPrice.toString()}
              onChange={(e) => setRestockData({ ...restockData, costPrice: parseFloat(e.target.value) || 0 })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Supplier"
              name="supplier"
              value={restockData.supplier}
              onChange={(e) => setRestockData({ ...restockData, supplier: e.target.value })}
            />
            <FormField
              label="Invoice ID"
              name="invoiceId"
              value={restockData.invoiceId}
              onChange={(e) => setRestockData({ ...restockData, invoiceId: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Input Unit</label>
              <select
                value={restockData.inputUnit}
                onChange={(e) =>
                  setRestockData({
                    ...restockData,
                    inputUnit: e.target.value as AddInventoryItemInput['unit'],
                  })
                }
                className="w-full bg-[#111827] border border-white/10 rounded-xl py-2 px-4 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors h-[42px]"
              >
                <option value="kg">kg (Kilogram)</option>
                <option value="g">g (Gram)</option>
                <option value="l">l (Liter)</option>
                <option value="ml">ml (Milliliter)</option>
                <option value="piece">piece (Piece)</option>
              </select>
            </div>

            <FormField
              label="Expiry Date (optional)"
              name="expiryDate"
              type="date"
              value={restockData.expiryDate}
              onChange={(e) => setRestockData({ ...restockData, expiryDate: e.target.value })}
            />
          </div>

          <p className="text-xs text-gray-500 italic mt-1">
            FEFO is automatic: earliest expiry is consumed first. Expiry date is optional, but strongly recommended for perishable items.
          </p>
        </div>
      </Modal>

      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={selectedItem ? `Edit ${selectedItem.name}` : 'Edit Item'}
        size="md"
        onSubmit={handleEditSubmit}
        submitLabel="Save Changes"
        isLoading={isSaving}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Ingredient Name"
              name="name"
              value={editItemData.name || ''}
              onChange={(e) => setEditItemData({ ...editItemData, name: e.target.value })}
              required
            />
            <FormField
              label="SKU Code"
              name="sku"
              value={editItemData.sku || ''}
              onChange={(e) => setEditItemData({ ...editItemData, sku: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Quantity"
              name="quantity"
              type="number"
              step="0.01"
              value={editItemData.quantity?.toString() || '0'}
              onChange={(e) => setEditItemData({ ...editItemData, quantity: parseFloat(e.target.value) || 0 })}
              required
            />
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Unit</label>
              <select
                value={editItemData.unit || 'kg'}
                onChange={(e) => setEditItemData({ ...editItemData, unit: e.target.value as AddInventoryItemInput['unit'] })}
                className="w-full bg-[#111827] border border-white/10 rounded-xl py-2 px-4 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors h-[42px]"
              >
                <option value="kg">kg (Kilogram)</option>
                <option value="g">g (Gram)</option>
                <option value="l">l (Liter)</option>
                <option value="ml">ml (Milliliter)</option>
                <option value="piece">piece (Piece)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Min Threshold (Alert Level)"
              name="minThreshold"
              type="number"
              step="0.01"
              value={editItemData.minThreshold?.toString() || '0'}
              onChange={(e) => setEditItemData({ ...editItemData, minThreshold: parseFloat(e.target.value) || 0 })}
              required
            />
            <FormField
              label="Cost per Unit (₨)"
              name="costPerUnit"
              type="number"
              step="0.01"
              value={editItemData.costPerUnit?.toString() || '0'}
              onChange={(e) => setEditItemData({ ...editItemData, costPerUnit: parseFloat(e.target.value) || 0 })}
              required
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default InventoryView;