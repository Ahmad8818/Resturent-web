import React, { useState, useMemo } from 'react';
import { Plus, Edit, Trash2, Loader, LayoutGrid, List, AlertCircle, ChefHat } from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import { Modal } from '../components/Modal';
import { FormField } from '../components/FormField';
import { Table, TableColumn } from '../components/Table';
import { SearchFilter } from '../components/Filters';
import { IChef } from '../types';
import { CanAccess } from '../components/CanAccess';
import { useAuth } from '../hooks/useAuth';
import { useChefsQuery, useCreateChef, useUpdateChef, useDeleteChef } from '../hooks/chef';

export const ChefsView = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingChef, setEditingChef] = useState<IChef | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const { data: chefs = [], isLoading, error, refetch } = useChefsQuery();
  const createMutation = useCreateChef();
  const updateMutation = useUpdateChef();
  const deleteMutation = useDeleteChef();

  const [formData, setFormData] = useState<Partial<IChef>>({
    name: '',
    role: '',
    specialty: '',
    experienceYears: 0,
    bio: '',
    quote: '',
    isActive: true,
  });

  const [imageFile, setImageFile] = useState<File | null>(null);

  const filteredChefs = useMemo(() => {
    return chefs.filter(
      (chef: IChef) =>
        chef.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        chef.role?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        chef.specialty?.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [searchQuery, chefs]);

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

    const submitFormData = new FormData();
    (Object.keys(formData) as Array<keyof Partial<IChef>>).forEach(key => {
      const value = formData[key];
      if (value !== undefined && value !== null) {
        submitFormData.append(key, String(value));
      }
    });

    if (imageFile) {
      submitFormData.append('image', imageFile);
    }

    try {
      if (editingChef?._id) {
        await updateMutation.mutateAsync({ id: editingChef._id, data: submitFormData });
      } else {
        await createMutation.mutateAsync(submitFormData);
      }
      handleModalClose();
    } catch (err) {
      // Error handled by mutation toast
    }
  };

  const handleDelete = async (id: string) => {

    try {
      await deleteMutation.mutateAsync(id);
    } catch (err) {
      // Error handled by mutation toast
    }

  };

  const handleEdit = (chef: IChef) => {
    setEditingChef(chef);
    setFormData({
      name: chef.name,
      role: chef.role,
      specialty: chef.specialty,
      experienceYears: chef.experienceYears,
      bio: chef.bio,
      quote: chef.quote,
      isActive: chef.isActive,
    });
    setImageFile(null);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingChef(null);
    setFormData({
      name: '',
      role: '',
      specialty: '',
      experienceYears: 0,
      bio: '',
      quote: '',
      isActive: true,
    });
    setImageFile(null);
    setFormErrors({});
  };

  const { user } = useAuth();

  const tableColumns: TableColumn<IChef>[] = useMemo(() => {
    const cols: TableColumn<IChef>[] = [
      {
        key: 'name',
        label: 'Chef Info',
        render: (_, chef) => (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 overflow-hidden">
              {chef.image ? (
                <img src={chef.image.url} alt={chef.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-indigo-400">
                  <ChefHat className="w-5 h-5" />
                </div>
              )}
            </div>
            <div>
              <p className="font-bold text-white text-sm">{chef.name}</p>
              <p className="text-[10px] text-gray-400">{chef.role}</p>
            </div>
          </div>
        ),
      },
      {
        key: 'specialty',
        label: 'Specialty',
        render: (v) => <span className="text-gray-300">{v || 'N/A'}</span>,
      },
      {
        key: 'experienceYears',
        label: 'Exp.',
        render: (v) => <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 text-xs font-bold">{v} Yrs</span>,
      },
      {
        key: 'isActive',
        label: 'Status',
        render: (v) => (
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${v ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
            {v ? 'ACTIVE' : 'INACTIVE'}
          </span>
        ),
      },
    ];

    if (user?.role === 'admin') {
      cols.push({
        key: '_id',
        label: 'Actions',
        render: (_, chef) => (
          <div className="flex gap-2 justify-end">
            <button onClick={() => handleEdit(chef)} className="p-2 text-indigo-400 hover:bg-white/5 rounded-lg transition-colors">
              <Edit className="w-4 h-4" />
            </button>
            <button onClick={() => handleDelete(chef._id!)} className="p-2 text-red-400 hover:bg-white/5 rounded-lg transition-colors">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ),
      });
    }

    return cols;
  }, [user]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <Loader className="w-10 h-10 text-indigo-500 animate-spin" />
        <p className="text-gray-400 font-medium">Loading culinary team...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Culinary Management</h1>
          <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
            <span className="inline-block w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
            Showcase and manage your expert chef team
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-white/5 p-1 rounded-xl border border-white/10 shadow-inner">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-indigo-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-lg transition-all ${viewMode === 'table' ? 'bg-indigo-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <CanAccess requiredRole="admin">
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:opacity-90 text-white rounded-xl shadow-lg shadow-indigo-500/20 transition-all font-semibold"
            >
              <Plus className="w-4 h-4 mr-2" /> Add Chef
            </button>
          </CanAccess>
        </div>
      </div>

      <div className="flex gap-4">
        <SearchFilter
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search by name, role, or specialty..."
          onClear={() => setSearchQuery('')}
        />
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center gap-3">
          <AlertCircle className="w-5 h-5" />
          <p className="text-sm">Failed to load chefs. Click to retry.</p>
          <button onClick={() => refetch()} className="ml-auto text-xs font-bold underline">Retry</button>
        </div>
      )}

      {filteredChefs.length > 0 ? (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredChefs.map((chef: IChef) => (
              <GlassCard key={chef._id} className="overflow-hidden group flex flex-col hover:border-white/20 transition-all">
                <div className="h-48 relative overflow-hidden bg-white/5">
                  {chef.image ? (
                    <img
                      src={chef.image.url}
                      alt={chef.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-600">
                      <ChefHat className="w-20 h-20 opacity-10" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F19] to-transparent opacity-60" />
                  <div className="absolute top-4 right-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black tracking-widest border ${chef.isActive ? 'bg-emerald-500 text-white border-emerald-400' : 'bg-red-500 text-white border-red-400'}`}>
                      {chef.isActive ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col">
                  <div className="mb-4">
                    <h3 className="text-xl font-black text-white">{chef.name}</h3>
                    <p className="text-sm text-indigo-400 font-bold uppercase tracking-wider">{chef.role}</p>
                  </div>

                  <div className="flex gap-4 mb-4 text-xs font-bold text-gray-400">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-gray-500 uppercase">Specialty</span>
                      <span className="text-white mt-1">{chef.specialty || 'General'}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] text-gray-500 uppercase">Exp.</span>
                      <span className="text-white mt-1">{chef.experienceYears} Years</span>
                    </div>
                  </div>

                  <p className="text-xs text-gray-500 line-clamp-2 italic mb-6">"{chef.bio || 'No biography available.'}"</p>

                  <CanAccess requiredRole="admin">
                    <div className="flex gap-2 pt-4 border-t border-white/5 mt-auto">
                      <button
                        onClick={() => handleEdit(chef)}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-xs font-bold text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-colors border border-indigo-500/20"
                      >
                        <Edit className="w-3.5 h-3.5" /> EDIT
                      </button>
                      <button
                        onClick={() => handleDelete(chef._id!)}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-xs font-bold text-red-400 hover:bg-red-500/10 rounded-lg transition-colors border border-red-500/20"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> DELETE
                      </button>
                    </div>
                  </CanAccess>
                </div>
              </GlassCard>
            ))}
          </div>
        ) : (
          <GlassCard className="overflow-hidden border-white/5">
            <Table columns={tableColumns} data={filteredChefs} isLoading={isLoading} />
          </GlassCard>
        )
      ) : (
        <GlassCard className="p-20 text-center flex flex-col items-center gap-4 opacity-50">
          <ChefHat className="w-16 h-16 text-gray-600" />
          <p className="text-xl font-bold text-white">No chefs found</p>
        </GlassCard>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        title={editingChef ? 'Update Chef Bio' : 'Recruit New Chef'}
        size="lg"
        onSubmit={handleSubmit}
        isLoading={createMutation.isPending || updateMutation.isPending}
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Chef Name"
              name="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Full name"
              required
              error={formErrors.name}
            />
            <FormField
              label="Professional Role"
              name="role"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              placeholder="e.g. Executive Chef"
              required
              error={formErrors.role}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="specialty"
              name="specialty"
              value={formData.specialty}
              onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
              placeholder="e.g. Italian, Desserts"
            />
            <FormField
              label="Experience (Years)"
              name="experienceYears"
              type="number"
              value={formData.experienceYears}
              onChange={(e) => setFormData({ ...formData, experienceYears: parseInt(e.target.value) })}
            />
          </div>

          <FormField
            label="Biography"
            name="bio"
            type="textarea"
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            placeholder="Tell us about their culinary journey..."
            rows={3}
          />

          <div>
            <label className="text-sm font-bold text-gray-400 mb-2 block uppercase tracking-wider">Chef Portrait</label>
            <div className="flex items-center gap-4">
              {editingChef?.image && !imageFile && (
                <img src={editingChef.image.url} className="w-16 h-16 rounded-lg object-cover border border-white/10" alt="Pre" />
              )}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                className="flex-1 bg-white/5 border border-white/10 rounded-lg p-2 text-xs text-gray-400 file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-[10px] file:font-black file:bg-indigo-500 file:text-white"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 bg-white/5 rounded-xl border border-white/10">
            <input
              type="checkbox"
              id="isActive"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="w-4 h-4 rounded border-white/10 bg-white/5 text-indigo-500 focus:ring-indigo-500"
            />
            <label htmlFor="isActive" className="text-sm font-bold text-white">Active Team Member</label>
          </div>
        </div>
      </Modal>
    </div>
  );
};
