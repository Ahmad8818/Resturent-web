import React, { useState, useEffect } from 'react';
import { Plus, MapPin, Users } from 'lucide-react';
import { useBranchesQuery, useCreateBranch, useUpdateBranch, useDeleteBranch } from '../hooks/branch';
import { useRestaurantsQuery } from '../hooks/restaurant';
import { BranchesGrid, AddBranchModal } from '../components/BranchComponents';
import { IBranch, CreateBranchInput, UpdateBranchInput } from '../types/branch';
import { CanAccess } from '../components/CanAccess';
import { Alert } from '../components/Alert';
import toast from 'react-hot-toast';

export const BranchesView = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<IBranch | null>(null);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string>(() => {
    // Load from localStorage on initial mount
    return localStorage.getItem('restaurantId') || '';
  });

  // Queries
  const { data: branches = [], isLoading, error } = useBranchesQuery();
  const { data: restaurants = [] } = useRestaurantsQuery();

  // Auto-select first restaurant if none selected
  useEffect(() => {
    if (!selectedRestaurantId && restaurants.length > 0) {
      const restaurantId = restaurants[0]._id;
      setSelectedRestaurantId(restaurantId);
      localStorage.setItem('restaurantId', restaurantId);
    }
  }, [restaurants, selectedRestaurantId]);

  // Persist selectedRestaurantId to localStorage when it changes
  useEffect(() => {
    if (selectedRestaurantId) {
      localStorage.setItem('restaurantId', selectedRestaurantId);
    }
  }, [selectedRestaurantId]);

  // Mutations
  const createBranch = useCreateBranch();
  const updateBranch = useUpdateBranch();
  const deleteBranch = useDeleteBranch();

  const handleLaunchCreate = () => {
    setEditingBranch(null);
    setIsModalOpen(true);
  };

  const handleEdit = (branch: IBranch) => {
    setEditingBranch(branch);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingBranch(null);
  };

  const handleSubmit = async (data: CreateBranchInput | UpdateBranchInput | FormData) => {
    try {
      if (editingBranch) {
        await updateBranch.mutateAsync({
          id: editingBranch._id,
          input: data as UpdateBranchInput | FormData,
        });
      } else {
        await createBranch.mutateAsync(data as CreateBranchInput | FormData);
      }
      handleModalClose();
    } catch (err) {
      // Error handled by mutation toast
    }
  };

  const handleDelete = (id: string) => {
    deleteBranch.mutate(id);
  };

  // Filter branches by selected restaurant
  const filteredBranches = branches.filter((b) => b.restaurantId === selectedRestaurantId);

  const selectedRestaurant = restaurants.find((r) => r._id === selectedRestaurantId);

  return (
    <CanAccess requiredRole="admin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Branch Management</h1>
            <p className="text-slate-400 mt-2">
              {selectedRestaurant
                ? `Branches for ${selectedRestaurant.name}`
                : 'Manage your restaurant branches and locations'}
            </p>
          </div>

          <button
            onClick={handleLaunchCreate}
            disabled={createBranch.isPending || !selectedRestaurantId}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={20} />
            Add Branch
          </button>
        </div>

        {/* Restaurant Selector */}
        {restaurants.length > 0 && (
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
            <label className="block text-sm text-slate-300 mb-2">Select Restaurant:</label>
            <select
              value={selectedRestaurantId}
              onChange={(e) => setSelectedRestaurantId(e.target.value)}
              className="w-full md:w-64 px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">-- Select a restaurant --</option>
              {restaurants.map((restaurant) => (
                <option key={restaurant._id} value={restaurant._id}>
                  {restaurant.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Stats Cards */}
        {filteredBranches.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-indigo-600/20 to-indigo-600/5 border border-indigo-500/20 rounded-lg p-6">
              <p className="text-sm text-slate-400 mb-2">Total Branches</p>
              <p className="text-3xl font-bold text-white">{filteredBranches.length}</p>
            </div>

            <div className="bg-gradient-to-br from-green-600/20 to-green-600/5 border border-green-500/20 rounded-lg p-6">
              <p className="text-sm text-slate-400 mb-2">Total Capacity</p>
              <p className="text-3xl font-bold text-white">
                {filteredBranches.reduce((sum, b) => sum + b.totalCapacity, 0)}
              </p>
            </div>

            <div className="bg-gradient-to-br from-purple-600/20 to-purple-600/5 border border-purple-500/20 rounded-lg p-6">
              <p className="text-sm text-slate-400 mb-2">Locations</p>
              <p className="text-3xl font-bold text-white">{filteredBranches.length}</p>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <Alert
            type="error"
            title="Error Loading Branches"
            message={
              error instanceof Error ? error.message : 'Failed to load branches. Please try again.'
            }
          />
        )}

        {/* Branches List */}
        <BranchesGrid
          branches={filteredBranches}
          isLoading={isLoading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          isDeleting={deleteBranch.isPending}
        />

        {/* Add/Edit Modal */}
        <AddBranchModal
          isOpen={isModalOpen}
          onClose={handleModalClose}
          onSubmit={handleSubmit}
          editingBranch={editingBranch}
          isLoading={createBranch.isPending || updateBranch.isPending}
          restaurants={restaurants}
          selectedRestaurantId={selectedRestaurantId}
        />
      </div>
    </CanAccess>
  );
};
