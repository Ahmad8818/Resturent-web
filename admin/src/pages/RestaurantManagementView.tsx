import React, { useState } from 'react';
import { Plus, Trash2, Edit, Globe } from 'lucide-react';
import { useRestaurantsQuery, useCreateRestaurant, useUpdateRestaurant, useDeleteRestaurant } from '../hooks/restaurant';
import { IRestaurant, CreateRestaurantInput, UpdateRestaurantInput } from '../types/restaurant';
import { CanAccess } from '../components/CanAccess';
import { Alert } from '../components/Alert';
import toast from 'react-hot-toast';

interface AddRestaurantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateRestaurantInput | UpdateRestaurantInput | FormData) => Promise<void>;
  editingRestaurant?: IRestaurant | null;
  isLoading?: boolean;
}

const AddRestaurantModal: React.FC<AddRestaurantModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editingRestaurant,
  isLoading = false,
}) => {
  const [formData, setFormData] = useState<CreateRestaurantInput>(
    editingRestaurant
      ? {
          name: editingRestaurant.name,
          slug: editingRestaurant.slug,
          description: editingRestaurant.description,
          location: editingRestaurant.location,
        }
      : {
          name: '',
          slug: '',
          description: '',
          location: '',
        }
  );
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  React.useEffect(() => {
    if (!isOpen) return;

    if (editingRestaurant) {
      setFormData({
        name: editingRestaurant.name,
        slug: editingRestaurant.slug,
        description: editingRestaurant.description,
        location: editingRestaurant.location,
      });
      setLogoPreview(editingRestaurant.logo?.url || '');
      setLogoFile(null);
    } else {
      setFormData({
        name: '',
        slug: '',
        description: '',
        location: '',
      });
      setLogoPreview('');
      setLogoFile(null);
    }
    setErrors({});
  }, [editingRestaurant, isOpen]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) newErrors.name = 'Restaurant name is required';
    if (!formData.slug?.trim()) newErrors.slug = 'Slug is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      const payload: CreateRestaurantInput | FormData = logoFile
        ? (() => {
            const form = new FormData();
            form.append('name', formData.name);
            if (formData.slug) form.append('slug', formData.slug);
            form.append('description', formData.description || '');
            form.append('location', formData.location || '');
            form.append('logo', logoFile);
            return form;
          })()
        : formData;

      await onSubmit(payload);
      handleClose();
    } catch (error: any) {
      if (error.response?.data?.error?.errors) {
        const apiErrors: Record<string, string> = {};
        Object.entries(error.response.data.error.errors).forEach(([path, errorItem]: [string, any]) => {
          apiErrors[path] = errorItem.message || 'Validation error';
        });
        setErrors(apiErrors);
      }
    }
  };

  const handleClose = () => {
    setFormData({
      name: '',
      slug: '',
      description: '',
      location: '',
    });
    setErrors({});
    onClose();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 rounded-lg border border-slate-700 w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <h2 className="text-xl font-semibold text-white">
            {editingRestaurant ? 'Edit Restaurant' : 'Add New Restaurant'}
          </h2>
          <button
            onClick={handleClose}
            disabled={isLoading}
            className="text-slate-400 hover:text-white transition"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm text-slate-300 mb-1">Restaurant Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="e.g., The Golden Fork"
              className={`w-full px-3 py-2 bg-slate-800 border rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 ${
                errors.name ? 'border-red-500 focus:ring-red-500' : 'border-slate-700 focus:ring-indigo-500'
              }`}
              disabled={isLoading}
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">Slug *</label>
            <input
              type="text"
              name="slug"
              value={formData.slug}
              onChange={handleInputChange}
              placeholder="e.g., golden-fork"
              className={`w-full px-3 py-2 bg-slate-800 border rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 ${
                errors.slug ? 'border-red-500 focus:ring-red-500' : 'border-slate-700 focus:ring-indigo-500'
              }`}
              disabled={isLoading}
            />
            {errors.slug && <p className="text-red-500 text-xs mt-1">{errors.slug}</p>}
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Restaurant description..."
              rows={3}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">Restaurant Logo</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleLogoChange}
              className="w-full text-sm text-slate-300 file:bg-slate-700 file:text-white file:rounded-lg file:px-3 file:py-2"
              disabled={isLoading}
            />
            {logoPreview && (
              <div className="mt-3">
                <img src={logoPreview} alt="Logo preview" className="h-28 rounded-lg object-cover border border-slate-700" />
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">Location</label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleInputChange}
              placeholder="e.g., Riyadh, Saudi Arabia"
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              disabled={isLoading}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={isLoading}
              className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition disabled:opacity-50"
            >
              {isLoading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const RestaurantManagementView = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRestaurant, setEditingRestaurant] = useState<IRestaurant | null>(null);

  // Queries
  const { data: restaurants = [], isLoading, error } = useRestaurantsQuery();

  // Mutations
  const createRestaurant = useCreateRestaurant();
  const updateRestaurant = useUpdateRestaurant();
  const deleteRestaurant = useDeleteRestaurant();

  const handleLaunchCreate = () => {
    setEditingRestaurant(null);
    setIsModalOpen(true);
  };

  const handleEdit = (restaurant: IRestaurant) => {
    setEditingRestaurant(restaurant);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingRestaurant(null);
  };

  const handleSubmit = async (data: CreateRestaurantInput | UpdateRestaurantInput | FormData) => {
    try {
      if (editingRestaurant) {
        await updateRestaurant.mutateAsync({
          id: editingRestaurant._id,
          input: data as UpdateRestaurantInput | FormData,
        });
      } else {
        await createRestaurant.mutateAsync(data as CreateRestaurantInput | FormData);
      }
      handleModalClose();
    } catch (err) {
      // Error handled by mutation toast
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this restaurant?')) {
      deleteRestaurant.mutate(id);
    }
  };

  return (
    <CanAccess requiredRole="admin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Restaurant Management</h1>
            <p className="text-slate-400 mt-2">Manage your restaurants and their configurations</p>
          </div>

          <button
            onClick={handleLaunchCreate}
            disabled={createRestaurant.isPending}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={20} />
            Add Restaurant
          </button>
        </div>

        {/* Stats Cards */}
        {restaurants.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-indigo-600/20 to-indigo-600/5 border border-indigo-500/20 rounded-lg p-6">
              <p className="text-sm text-slate-400 mb-2">Total Restaurants</p>
              <p className="text-3xl font-bold text-white">{restaurants.length}</p>
            </div>

            <div className="bg-gradient-to-br from-green-600/20 to-green-600/5 border border-green-500/20 rounded-lg p-6">
              <p className="text-sm text-slate-400 mb-2">Active Plans</p>
              <p className="text-3xl font-bold text-white">
                {restaurants.filter((r) => r.subscription?.status === 'active').length}
              </p>
            </div>

            <div className="bg-gradient-to-br from-purple-600/20 to-purple-600/5 border border-purple-500/20 rounded-lg p-6">
              <p className="text-sm text-slate-400 mb-2">Active Restaurants</p>
              <p className="text-3xl font-bold text-white">
                {restaurants.filter((r) => r.isActive).length}
              </p>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <Alert
            type="error"
            title="Error loading restaurants"
            message={(error as any)?.response?.data?.message || 'Something went wrong'}
          />
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-indigo-500"></div>
          </div>
        )}

        {/* Restaurants List */}
        {!isLoading && restaurants.length === 0 ? (
          <div className="text-center py-12">
            <Globe size={48} className="mx-auto text-slate-400 mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No restaurants yet</h3>
            <p className="text-slate-400 mb-4">Create your first restaurant to get started</p>
            <button
              onClick={handleLaunchCreate}
              className="btn-primary flex items-center gap-2 mx-auto"
            >
              <Plus size={20} />
              Create Restaurant
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {restaurants.map((restaurant) => (
              <div
                key={restaurant._id}
                className="bg-slate-800 border border-slate-700 rounded-lg p-6 hover:border-slate-600 transition"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-white">{restaurant.name}</h3>
                    <p className="text-sm text-slate-400">{restaurant.slug}</p>
                  </div>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      restaurant.isActive
                        ? 'bg-green-600/20 text-green-400'
                        : 'bg-red-600/20 text-red-400'
                    }`}
                  >
                    {restaurant.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>

                {restaurant.description && (
                  <p className="text-sm text-slate-400 mb-3 line-clamp-2">
                    {restaurant.description}
                  </p>
                )}

                <div className="space-y-2 mb-4 text-sm">
                  <div className="flex justify-between text-slate-300">
                    <span>Plan:</span>
                    <span className="font-medium capitalize">{restaurant.subscription?.plan}</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Status:</span>
                    <span className={`font-medium ${
                      restaurant.subscription?.status === 'active'
                        ? 'text-green-400'
                        : 'text-red-400'
                    }`}>
                      {restaurant.subscription?.status}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(restaurant)}
                    disabled={updateRestaurant.isPending}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm rounded transition disabled:opacity-50"
                  >
                    <Edit size={16} />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(restaurant._id)}
                    disabled={deleteRestaurant.isPending}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded transition disabled:opacity-50"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <AddRestaurantModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSubmit={handleSubmit}
        editingRestaurant={editingRestaurant}
        isLoading={createRestaurant.isPending || updateRestaurant.isPending}
      />
    </CanAccess>
  );
};
