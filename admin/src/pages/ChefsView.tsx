import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, AlertCircle, CheckCircle, Loader } from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import { Modal } from '../components/Modal';
import { FormField } from '../components/FormField';
import { Table, TableColumn } from '../components/Table';
import { SearchFilter } from '../components/Filters';
import { Alert } from '../components/Alert';
import { chefService, IChef } from '../services/chefService';
import { CanAccess } from '../components/CanAccess';

export const ChefsView = () => {
  const [chefs, setChefs] = useState<IChef[]>([]);
  const [filteredChefs, setFilteredChefs] = useState<IChef[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [editingChef, setEditingChef] = useState<IChef | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [alert, setAlert] = useState<{ type: 'error' | 'success'; message: string } | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState<Partial<IChef>>({
    name: '',
    role: '',
    specialty: '',
    experienceYears: 0,
    bio: '',
    quote: '',
    image: '',
    signatureDishes: [],
    awards: [],
    socialLinks: {},
    isActive: true,
  });

  const [imageFile, setImageFile] = useState<File | null>(null);

  // Fetch chefs
  useEffect(() => {
    fetchChefs();
  }, []);

  // Filter chefs based on search
  useEffect(() => {
    const filtered = chefs.filter(
      (chef) =>
        chef.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        chef.role?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        chef.specialty?.toLowerCase().includes(searchQuery.toLowerCase()),
    );
    setFilteredChefs(filtered);
  }, [searchQuery, chefs]);

  const fetchChefs = async () => {
    setIsLoading(true);
    try {
      const data = await chefService.getAllChefs();
      setChefs(data);
      setAlert(null);
    } catch (error) {
      setAlert({ type: 'error', message: 'Failed to load chefs' });
    } finally {
      setIsLoading(false);
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.name?.trim()) errors.name = 'Chef name is required';
    if (!formData.role?.trim()) errors.role = 'Chef role is required';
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
      submitFormData.append('role', formData.role || '');
      submitFormData.append('specialty', formData.specialty || '');
      submitFormData.append('experienceYears', String(formData.experienceYears || 0));
      submitFormData.append('bio', formData.bio || '');
      submitFormData.append('quote', formData.quote || '');
      submitFormData.append('isActive', String(formData.isActive ?? true));

      if (imageFile) {
        submitFormData.append('image', imageFile);
      }

      if (editingChef?._id) {
        await chefService.updateChef(editingChef._id, submitFormData);
        setAlert({ type: 'success', message: 'Chef updated successfully' });
      } else {
        await chefService.createChef(submitFormData);
        setAlert({ type: 'success', message: 'Chef created successfully' });
      }

      await fetchChefs();
      resetForm();
      setIsModalOpen(false);
    } catch (error: any) {
      setAlert({ type: 'error', message: error.response?.data?.message || 'Failed to save chef' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this chef?')) return;

    setIsLoading(true);
    try {
      await chefService.deleteChef(id);
      setAlert({ type: 'success', message: 'Chef deleted successfully' });
      await fetchChefs();
    } catch (error: any) {
      setAlert({ type: 'error', message: error.response?.data?.message || 'Failed to delete chef' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (chef: IChef) => {
    setEditingChef(chef);
    setFormData(chef);
    setImageFile(null);
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      role: '',
      specialty: '',
      experienceYears: 0,
      bio: '',
      quote: '',
      image: '',
      signatureDishes: [],
      awards: [],
      socialLinks: {},
      isActive: true,
    });
    setImageFile(null);
    setEditingChef(null);
    setFormErrors({});
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    resetForm();
  };

  const tableColumns: TableColumn<IChef>[] = [
    {
      key: '_id' as any,
      label: 'Chef ID',
      render: (value) => (
        <span className="font-mono text-xs text-gray-400">{String(value).substring(0, 8)}...</span>
      ),
      width: '100px',
    },
    {
      key: 'name',
      label: 'Name',
      sortable: true,
    },
    {
      key: 'role',
      label: 'Role',
    },
    {
      key: 'specialty',
      label: 'Specialty',
    },
    {
      key: 'experienceYears',
      label: 'Experience',
      render: (value) => `${value || 0} years`,
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (value) => (
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium border ${
            value
              ? 'bg-green-500/10 text-green-400 border-green-500/20'
              : 'bg-red-500/10 text-red-400 border-red-500/20'
          }`}
        >
          {value ? 'Active' : 'Inactive'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Chef Management</h1>
          <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
            <span className="inline-block w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
            Manage restaurant chefs and culinary team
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
            <Plus className="w-4 h-4 mr-2" /> Add Chef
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
          placeholder="Search by name, role, or specialty..."
          onClear={() => setSearchQuery('')}
        />
      </div>

      {/* Chef Grid View */}
      {filteredChefs.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredChefs.map((chef) => (
              <GlassCard key={chef._id} className="overflow-hidden group flex flex-col hover:border-indigo-500/30 transition-all">
                {/* Chef Image */}
                {chef.image && (
                  <div className="h-40 relative overflow-hidden">
                    <img
                      src={chef.image}
                      alt={chef.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1A1F2C] to-transparent opacity-80" />
                  </div>
                )}

                {/* Chef Info */}
                <div className="p-6 flex-1 flex flex-col">
                  <div className="mb-2">
                    <h3 className="text-lg font-bold text-white">{chef.name}</h3>
                    <p className="text-sm text-indigo-400 font-medium">{chef.role}</p>
                  </div>

                  {chef.specialty && (
                    <p className="text-xs text-gray-400 mb-3">{chef.specialty}</p>
                  )}

                  <div className="flex gap-2 mb-4">
                    {chef.isActive ? (
                      <span className="text-xs px-2 py-1 rounded-full bg-green-500/10 text-green-400 border border-green-500/20">
                        Active
                      </span>
                    ) : (
                      <span className="text-xs px-2 py-1 rounded-full bg-red-500/10 text-red-400 border border-red-500/20">
                        Inactive
                      </span>
                    )}
                    {chef.experienceYears && (
                      <span className="text-xs px-2 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                        {chef.experienceYears} yrs exp.
                      </span>
                    )}
                  </div>

                  {chef.bio && (
                    <p className="text-xs text-gray-400 line-clamp-2 mb-4 flex-1">{chef.bio}</p>
                  )}

                  {/* Actions */}
                  <CanAccess requiredRole="admin">
                    <div className="flex gap-2 pt-4 border-t border-white/5">
                      <button
                        onClick={() => handleEdit(chef)}
                        className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-sm text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 rounded-lg transition-colors"
                      >
                        <Edit className="w-4 h-4" /> Edit
                      </button>
                      <button
                        onClick={() => chef._id && handleDelete(chef._id)}
                        className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" /> Delete
                      </button>
                    </div>
                  </CanAccess>
                </div>
              </GlassCard>
            ))}
          </div>

          <div className="text-center text-sm text-gray-400 py-4">
            Showing {filteredChefs.length} of {chefs.length} chefs
          </div>
        </>
      ) : (
        <GlassCard className="p-12 text-center">
          <div className="text-gray-400 space-y-2">
            <p className="text-lg font-semibold">No chefs found</p>
            <p className="text-sm">
              {searchQuery
                ? 'Try adjusting your search filters'
                : 'Create your first chef by clicking the "Add Chef" button'}
            </p>
          </div>
        </GlassCard>
      )}

      {/* Chef Form Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        title={editingChef ? 'Edit Chef' : 'Add New Chef'}
        size="lg"
        onSubmit={handleSubmit}
        submitLabel={editingChef ? 'Update Chef' : 'Create Chef'}
        isLoading={isLoading}
      >
        <div className="space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white upper">Basic Information</h3>
            <FormField
              label="Chef Name"
              name="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Gordon Ramsay"
              required
              error={formErrors.name}
            />
            <FormField
              label="Role/Position"
              name="role"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              placeholder="e.g., Executive Chef, Head Pastry Chef"
              required
              error={formErrors.role}
            />
            <FormField
              label="Specialty"
              name="specialty"
              value={formData.specialty}
              onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
              placeholder="e.g., French Cuisine, Italian Pasta"
            />
            <FormField
              label="Experience (Years)"
              name="experienceYears"
              type="number"
              value={formData.experienceYears}
              onChange={(e) => setFormData({ ...formData, experienceYears: parseInt(e.target.value) })}
              min={0}
              max={60}
            />
          </div>

          {/* Description & Quote */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white uppercase">Additional Info</h3>
            <FormField
              label="Bio"
              name="bio"
              type="textarea"
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              placeholder="Brief biography or background..."
              rows={3}
            />
            <FormField
              label="Quote"
              name="quote"
              type="textarea"
              value={formData.quote}
              onChange={(e) => setFormData({ ...formData, quote: e.target.value })}
              placeholder="Inspirational quote from the chef..."
              rows={2}
            />
          </div>

          {/* Image Upload */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white uppercase">Image</h3>
            {editingChef?.image && !imageFile && (
              <div className="w-24 h-24 rounded-lg overflow-hidden border border-white/10">
                <img src={editingChef.image} alt={editingChef.name} className="w-full h-full object-cover" />
              </div>
            )}
            <FormField
              label="Chef Photo"
              name="image"
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = (e.target as HTMLInputElement).files?.[0];
                if (file) setImageFile(file);
              }}
            />
          </div>

          {/* Social Links */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white uppercase">Social Links (Optional)</h3>
            <FormField
              label="Instagram"
              name="instagram"
              value={formData.socialLinks?.instagram || ''}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  socialLinks: { ...formData.socialLinks, instagram: e.target.value },
                })
              }
              placeholder="@instagram_handle"
            />
            <FormField
              label="LinkedIn"
              name="linkedin"
              value={formData.socialLinks?.linkedin || ''}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  socialLinks: { ...formData.socialLinks, linkedin: e.target.value },
                })
              }
              placeholder="LinkedIn profile URL"
            />
            <FormField
              label="Twitter"
              name="twitter"
              value={formData.socialLinks?.twitter || ''}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  socialLinks: { ...formData.socialLinks, twitter: e.target.value },
                })
              }
              placeholder="@twitter_handle"
            />
          </div>

          {/* Status */}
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
