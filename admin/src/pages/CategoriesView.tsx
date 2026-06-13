import React, { useState } from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import { Modal } from '../components/Modal';
import { FormField } from '../components/FormField';
import { SearchFilter } from '../components/Filters';
import { Alert } from '../components/Alert';
import { ICategory } from '../types';
import { CanAccess } from '../components/CanAccess';
import { useCategories, useCreateCategory, useUpdateCategory, useDeleteCategory } from '../hooks/category';

export const CategoriesView = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ICategory | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState<Partial<ICategory>>({
    name: '',
    isActive: true,
  });

  const [imageFile, setImageFile] = useState<File | null>(null);

  const { data: categories = [], isLoading, error } = useCategories();
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const deleteMutation = useDeleteCategory();

  const filteredCategories = categories.filter((cat: ICategory) =>
    cat.name?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.name?.trim()) errors.name = 'Category name is required';
    return errors;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const submitData = new FormData();
    submitData.append('name', formData.name || '');
    submitData.append('isActive', String(formData.isActive ?? true));
    if (imageFile) submitData.append('image', imageFile);

    if (editingCategory?._id) {
      updateMutation.mutate({ id: editingCategory._id, data: submitData }, {
        onSuccess: () => handleModalClose()
      });
    } else {
      createMutation.mutate(submitData, {
        onSuccess: () => handleModalClose()
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
    } catch (err) {
      // Error handled by mutation toast
    }
    // if (window.confirm('Are you sure you want to delete this category?')) {
    // deleteMutation.mutate(id);
    // }
  };

  const handleEdit = (category: ICategory) => {
    setEditingCategory(category);
    setFormData(category);
    setImageFile(null);
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setFormData({ name: '', isActive: true });
    setImageFile(null);
    setEditingCategory(null);
    setFormErrors({});
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    resetForm();
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Category Management</h1>
          <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
            <span className="inline-block w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
            Organize your menu into categories
          </p>
        </div>
        <CanAccess requiredRole={['admin', 'manager']}>
          <button
            onClick={() => {
              resetForm();
              setIsModalOpen(true);
            }}
            className="flex items-center px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white rounded-lg shadow-lg"
          >
            <Plus className="w-4 h-4 mr-2" /> Add Category
          </button>
        </CanAccess>
      </div>

      {error && <Alert type="error" message={(error as any)?.response?.data?.message || 'Failed to load categories'} />}

      <div className="flex gap-4">
        <SearchFilter
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search categories..."
          onClear={() => setSearchQuery('')}
        />
      </div>

      {filteredCategories.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredCategories.map((category: ICategory) => (
            <GlassCard key={category._id} className="group overflow-hidden p-4">
              {category.image && (
                <div className="h-32 mb-4 rounded-lg overflow-hidden">
                  <img src={category.image.url} alt={category.name} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                </div>
              )}
              <h3 className="font-bold text-white mb-2 line-clamp-2">{category.name}</h3>
              <div className="mb-4">
                <span className={`inline-block text-xs px-2 py-1 rounded-full border ${category.isActive ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                  {category.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <CanAccess requiredRole={['admin', 'manager']}>
                <div className="flex gap-2 pt-4 border-t border-white/5">
                  <button onClick={() => handleEdit(category)} className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-xs text-indigo-400 hover:bg-indigo-500/10 rounded-lg">
                    <Edit className="w-3 h-3" /> Edit
                  </button>
                  <button onClick={() => category._id && handleDelete(category._id)} disabled={deleteMutation.isPending} className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 rounded-lg disabled:opacity-50">
                    <Trash2 className="w-3 h-3" /> {deleteMutation.isPending ? '...' : 'Delete'}
                  </button>
                </div>
              </CanAccess>
            </GlassCard>
          ))}
        </div>
      ) : !isLoading && (
        <GlassCard className="p-12 text-center">
          <p className="text-gray-400">No categories found</p>
        </GlassCard>
      )}

      {isLoading && <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <GlassCard key={i} className="h-48 animate-pulse bg-white/5"><div /></GlassCard>)}
      </div>}

      <Modal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        title={editingCategory ? 'Edit Category' : 'Add New Category'}
        size="md"
        onSubmit={handleSubmit}
        submitLabel={editingCategory ? 'Update Category' : 'Create Category'}
        isLoading={isSaving}
      >
        <div className="space-y-6">
          <FormField
            label="Category Name"
            name="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., Appetizers"
            required
            error={formErrors.name}
          />

          <FormField
            label="Category Image"
            name="image"
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = (e.target as HTMLInputElement).files?.[0];
              if (file) setImageFile(file);
            }}
          />

          <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
            <label className="text-sm font-medium text-gray-300">Active Status</label>
            <input
              type="checkbox"
              checked={formData.isActive ?? true}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="rounded"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};
