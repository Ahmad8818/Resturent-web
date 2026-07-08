import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Loader } from 'lucide-react';
import DealForm from '../../components/deals/DealForm';
import { useUpdateDeal , DEALS_QUERY_KEY} from '../../hooks/deal';
import { useQuery } from '@tanstack/react-query';
import { dealApiService } from '../../services/deal.api';
// import { DEALS_QUERY_KEY } from '../hooks/useDeals';
import toast from 'react-hot-toast';

const EditDealPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const { data: deal, isLoading } = useQuery({
    queryKey: [DEALS_QUERY_KEY, id],
    queryFn: () => dealApiService.getDealById(id!),
    enabled: !!id,
    staleTime: 2 * 60 * 1000,
  });

  const { mutate: updateDeal, isPending } = useUpdateDeal();

  const handleSubmit = (formData: FormData) => {
    if (!id) return;
    updateDeal({ id, data: formData }, {
      onSuccess: () => {
        toast.success('Deal updated successfully!');
        navigate('/admin/deals');
      },
      onError: (err: any) => {
        toast.error(err?.response?.data?.message || 'Failed to update deal');
      }
    });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <Loader className="w-10 h-10 text-indigo-400 animate-spin" />
        <span className="text-slate-400 text-sm font-medium">Loading deal details...</span>
      </div>
    );
  }

  if (!deal) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <p className="text-slate-400 text-sm font-semibold">Deal not found or was deleted.</p>
        <button
          type="button"
          onClick={() => navigate('/admin/deals')}
          className="mt-4 text-indigo-400 hover:text-indigo-300 text-sm underline"
        >
          Back to Deals
        </button>
      </div>
    );
  }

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
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.3)]">
              <Pencil className="w-4 h-4 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Edit Deal</h1>
          </div>
          <p className="text-slate-400 text-sm pl-11">
            Editing: <span className="text-white font-semibold">{deal.name}</span>
          </p>
        </div>
      </div>

      {/* Deal Wizard Form in edit mode */}
      <DealForm
        onSubmit={handleSubmit}
        isSubmitting={isPending}
        initialData={deal}
      />
    </div>
  );
};

export default EditDealPage;
