import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import { Modal } from '../components/Modal';
import { FormField } from '../components/FormField';
import { SearchFilter } from '../components/Filters';
import { Alert } from '../components/Alert';
import { categoryService, ICategory } from '../services/categoryService';
import { CanAccess } from '../components/CanAccess';

export const CategoriesView = () => {
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [filteredCategories, setFilteredCategories] = useState<ICategory[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ICategory | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [alert, setAlert] = useState<{ type: 'error' | 'success'; message: string } | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState<Partial<ICategory>>({
    name: '',
    image: '',
    isActive: true,
  });

  const [imageFile, setImageFile] = useState<File | null>(null);

  // Fetch categories
  useEffect(() => {
    fetchCategories();
  }, []);

  // Filter categories
  useEffect(() => {
    const filtered = categories.filter((cat) =>
      cat.name?.toLowerCase().includes(searchQuery.toLowerCase()),
    );
    setFilteredCategories(filtered);
  }, [searchQuery, categories]);

  const fetchCategories = async () => {
    setIsLoading(true);
    try {
      const data = await categoryService.getAllCategories();
      setCategories(data);
      setAlert(null);
    } catch (error) {
      setAlert({ type: 'error', message: 'Failed to load categories' });
    } finally {
      setIsLoading(false);
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.name?.trim()) errors.name = 'Category name is required';
    if (formData.name && formData.name.length > 50)
      errors.name = 'Category name cannot exceed 50 characters';
    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setIsLoading(true);
    try {
      const submitFormData = new FormData();
      submitFormData.append('name', formData.name || '');
      submitFormData.append('isActive', String(formData.isActive ?? true));

      if (imageFile) {
        submitFormData.append('image', imageFile);
      }

      if (editingCategory?._id) {
        await categoryService.updateCategory(editingCategory._id, submitFormData);
        setAlert({ type: 'success', message: 'Category updated successfully' });
      } else {
        await categoryService.createCategory(submitFormData);
        setAlert({ type: 'success', message: 'Category created successfully' });
      }

      await fetchCategories();
      resetForm();
      setIsModalOpen(false);
    } catch (error: any) {
      setAlert({ type: 'error', message: error.response?.data?.message || 'Failed to save category' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category? This action cannot be undone.'))
      return;

    setIsLoading(true);
    try {
      await categoryService.deleteCategory(id);
      setAlert({ type: 'success', message: 'Category deleted successfully' });
      await fetchCategories();
    } catch (error: any) {
      setAlert({ type: 'error', message: error.response?.data?.message || 'Failed to delete category' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (category: ICategory) => {
    setEditingCategory(category);
    setFormData(category);
    setImageFile(null);
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      image: '',
      isActive: true,
    });
    setImageFile(null);
    setEditingCategory(null);
    setFormErrors({});
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    resetForm();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Category Management</h1>
          <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
            <span className="inline-block w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
            Organize your menu into categories
          </p>
        </div>
        <CanAccess requiredRole="admin">
          <button
            onClick={() => {
              resetForm();
              setIsModalOpen(true);
            }}
            className="flex items-center px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white rounded-lg shadow-lg transition-all hover:shadow-indigo-500/25"
          >
            <Plus className="w-4 h-4 mr-2" /> Add Category
          </button>
        </CanAccess>
      </div>

      {/* Alert */}
      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      {/* Search Bar */}
      <div className="flex gap-4">
        <SearchFilter
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search categories..."
          onClear={() => setSearchQuery('')}
        />
      </div>

      {/* Categories Grid */}
      {filteredCategories.length > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredCategories.map((category) => (
              <GlassCard
                key={category._id}
                className="group overflow-hidden hover:border-indigo-500/30 transition-all cursor-pointer p-4"
              >
                {/* Category Image */}
                {category.image && (
                  <div className="h-32 mb-4 rounded-lg overflow-hidden">
                    <img
                      src={category.image}
                      alt={category.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                )}

                {/* Category Name */}
                <h3 className="font-bold text-white mb-2 line-clamp-2">{category.name}</h3>

                {/* Status Badge */}
                <div className="mb-4">
                  {category.isActive ? (
                    <span className="inline-block text-xs px-2 py-1 rounded-full bg-green-500/10 text-green-400 border border-green-500/20">
                      Active
                    </span>
                  ) : (
                    <span className="inline-block text-xs px-2 py-1 rounded-full bg-red-500/10 text-red-400 border border-red-500/20">
                      Inactive
                    </span>
                  )}
                </div>

                {/* Actions */}
                <CanAccess requiredRole="admin">
                  <div className="flex gap-2 pt-4 border-t border-white/5">
                    <button
                      onClick={() => handleEdit(category)}
                      className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-xs text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 rounded-lg transition-colors"
                    >
                      <Edit className="w-3 h-3" /> Edit
                    </button>
                    <button
                      onClick={() => category._id && handleDelete(category._id)}
                      className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  </div>
                </CanAccess>
              </GlassCard>
            ))}
          </div>

          <div className="text-center text-sm text-gray-400 py-4">
            Showing {filteredCategories.length} of {categories.length} categories
          </div>
        </>
      ) : (
        <GlassCard className="p-12 text-center">
          <div className="text-gray-400 space-y-2">
            <p className="text-lg font-semibold">No categories found</p>
            <p className="text-sm">
              {searchQuery
                ? 'Try adjusting your search'
                : 'Create your first category by clicking the "Add Category" button'}
            </p>
          </div>
        </GlassCard>
      )}

      {/* Category Form Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        title={editingCategory ? 'Edit Category' : 'Add New Category'}
        size="md"
        onSubmit={handleSubmit}
        submitLabel={editingCategory ? 'Update Category' : 'Create Category'}
        isLoading={isLoading}
      >
        <div className="space-y-6">
          <FormField
            label="Category Name"
            name="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., Appetizers, Main Courses, Desserts"
            required
            error={formErrors.name}
          />

          {editingCategory?.image && !imageFile && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Current Image</label>
              <div className="w-32 h-32 rounded-lg overflow-hidden border border-white/10">
                <img
                  src={editingCategory.image}
                  alt={editingCategory.name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          )}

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
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.isActive ?? true}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="rounded"
              />
              <span className="text-sm text-gray-400">{formData.isActive ? 'Active' : 'Inactive'}</span>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
