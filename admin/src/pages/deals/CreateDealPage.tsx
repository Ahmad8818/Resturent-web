import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Tag } from 'lucide-react';
import DealForm from '../../components/deals/DealForm';
import { useCreateDeal } from '../../hooks/deal';
import toast from 'react-hot-toast';

const CreateDealPage: React.FC = () => {
  const navigate = useNavigate();
  const { mutate: createDeal, isPending } = useCreateDeal();

  const handleSubmit = (formData: FormData) => {
    createDeal(formData, {
      onSuccess: () => {
        toast.success('Deal created successfully!');
        navigate('/admin/deals');
      },
      onError: (err: any) => {
        toast.error(err?.response?.data?.message || 'Failed to create deal');
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => navigate('/admin/deals')}
          className="p-2 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white transition-all"
          title="Back to Deals"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.3)]">
              <Tag className="w-4 h-4 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Create New Deal</h1>
          </div>
          <p className="text-slate-400 text-sm pl-11">
            Define a new promotion or offer for your branches
          </p>
        </div>
      </div>

      {/* Deal Wizard Form */}
      <DealForm
        onSubmit={handleSubmit}
        isSubmitting={isPending}
      />
    </div>
  );
};

export default CreateDealPage;
