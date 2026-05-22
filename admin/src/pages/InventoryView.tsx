import React, { useState, useEffect } from 'react';
import { Plus, Search, AlertTriangle, RefreshCw, Trash2, Edit, Check, X, Package, ArrowUpRight } from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import { Modal } from '../components/Modal';
import { FormField } from '../components/FormField';
import { Alert } from '../components/Alert';
import { IInventoryItem } from '../types';
import inventoryService from '../services/inventoryService';
import toast from 'react-hot-toast';

export const InventoryView = () => {
  const [items, setItems] = useState<IInventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isRestockModalOpen, setIsRestockModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<IInventoryItem | null>(null);

  // Form states
  const [newItemData, setNewItemData] = useState({
    name: '',
    sku: '',
    quantity: 0,
    unit: 'kg',
    minThreshold: 0,
    costPerUnit: 0,
  });
  const [editItemData, setEditItemData] = useState<Partial<IInventoryItem>>({});
  const [restockData, setRestockData] = useState({
    addedQuantity: 0,
    inputUnit: 'kg',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  const fetchInventory = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await inventoryService.getInventoryItems();
      setItems(data);
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.message || 'Failed to fetch inventory items.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});
    
    // Validation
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
      fetchInventory();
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
      await inventoryService.restockItem(
        selectedItem._id,
        restockData.addedQuantity,
        restockData.inputUnit
      );
      toast.success(`Successfully restocked ${selectedItem.name}`);
      setIsRestockModalOpen(false);
      setRestockData({ addedQuantity: 0, inputUnit: selectedItem.unit });
      fetchInventory();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to restock item');
    } finally {
      setIsSaving(false);
    }
  };

  const openRestock = (item: IInventoryItem) => {
    setSelectedItem(item);
    setRestockData({ addedQuantity: 0, inputUnit: item.unit });
    setIsRestockModalOpen(true);
  };

  const openEdit = (item: IInventoryItem) => {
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
      fetchInventory();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update item');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteItem = async (item: IInventoryItem) => {
    if (!window.confirm(`Are you sure you want to delete ${item.name}?`)) return;
    try {
      setIsSaving(true);
      await inventoryService.deleteInventoryItem(item._id);
      toast.success('Inventory item deleted successfully');
      fetchInventory();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to delete item');
    } finally {
      setIsSaving(false);
    }
  };

  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const lowStockItems = items.filter(item => item.quantity <= item.minThreshold);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Inventory Management</h1>
          <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
            <span className="inline-block w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            Track ingredients, adjust stock levels, and monitor alerts.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white rounded-xl shadow-lg transition-all duration-200"
          >
            <Plus className="w-4 h-4 mr-2" /> Add Item
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Out of Stock</p>
            <p className="text-3xl font-bold text-rose-500 mt-1">
              {items.filter(item => item.quantity <= 0).length}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-400 border border-rose-500/20">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </GlassCard>
      </div>

      {/* Error Alert */}
      {error && <Alert type="error" message={error} />}

      {/* Filter and Search */}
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
        <div className="text-xs text-gray-400">
          Showing {filteredItems.length} of {items.length} items
        </div>
      </GlassCard>

      {/* Inventory Table */}
      {isLoading ? (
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
                  <th className="px-6 py-4">Ingredient Name</th>
                  <th className="px-6 py-4">SKU</th>
                  <th className="px-6 py-4">Current Stock</th>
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

                  return (
                    <tr key={item._id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-6 py-4 font-semibold text-white">{item.name}</td>
                      <td className="px-6 py-4 text-gray-400 font-mono">{item.sku}</td>
                      <td className="px-6 py-4">
                        <span className={`font-mono text-base font-bold ${isOut ? 'text-rose-500' : isLow ? 'text-amber-500' : 'text-emerald-400'}`}>
                          {item.quantity.toFixed(2)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-400 font-medium">{item.unit}</td>
                      <td className="px-6 py-4 text-gray-400 font-mono">{item.minThreshold}</td>
                      <td className="px-6 py-4 text-gray-400 font-mono">₨{item.costPerUnit?.toFixed(2) ?? '0.00'}</td>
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
                            title="Restock"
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

      {/* Add Modal */}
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
                onChange={(e) => setNewItemData({ ...newItemData, unit: e.target.value })}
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

      {/* Restock Modal */}
      <Modal
        isOpen={isRestockModalOpen}
        onClose={() => setIsRestockModalOpen(false)}
        title={selectedItem ? `Restock ${selectedItem.name}` : 'Restock Item'}
        size="md"
        onSubmit={handleRestockSubmit}
        submitLabel="Apply Restock"
        isLoading={isSaving}
      >
        <div className="space-y-4">
          {selectedItem && (
            <div className="p-4 bg-white/5 rounded-xl border border-white/10 text-sm space-y-1">
              <div className="flex justify-between">
                <span className="text-gray-400">Current Stock:</span>
                <span className="font-semibold text-white">{selectedItem.quantity} {selectedItem.unit}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Alert Level:</span>
                <span className="font-semibold text-amber-400">{selectedItem.minThreshold} {selectedItem.unit}</span>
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
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Input Unit</label>
              <select
                value={restockData.inputUnit}
                onChange={(e) => setRestockData({ ...restockData, inputUnit: e.target.value })}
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
          <p className="text-xs text-gray-500 italic mt-1">
            Note: If you input in a different unit than the storage unit, the system will automatically convert it (e.g. g to kg, ml to liters).
          </p>
        </div>
      </Modal>

      {/* Edit Modal */}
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
                onChange={(e) => setEditItemData({ ...editItemData, unit: e.target.value as any })}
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
