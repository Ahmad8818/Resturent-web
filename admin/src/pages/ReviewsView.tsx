import React, { useState, useMemo } from 'react';
import { Star, Trash2, MessageSquare, Loader, AlertCircle, TrendingUp, TrendingDown } from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import { Modal } from '../components/Modal';
import { Table, TableColumn } from '../components/Table';
import { SearchFilter, FilterSelect } from '../components/Filters';
import { Pagination } from '../components/Pagination';
import { IReview, IMenuItem } from '../types';
import { CanAccess } from '../components/CanAccess';
import { useReviewsQuery, useDeleteReview } from '../hooks/review';

export const ReviewsView = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [ratingFilter, setRatingFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedReview, setSelectedReview] = useState<IReview | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const itemsPerPage = 8;

  const { data: reviews = [], isLoading, error, refetch } = useReviewsQuery();
  const deleteMutation = useDeleteReview();

  const filteredReviews = useMemo(() => {
    let filtered = reviews.filter((review: IReview) => {
      const userName = review.user.name?.toLowerCase() || '';
      const menuItemName = (review.menuItem as IMenuItem)?.name?.toLowerCase() || '';
      const reviewText = review.review?.toLowerCase() || '';
      const search = searchQuery.toLowerCase();
      
      return userName.includes(search) || menuItemName.includes(search) || reviewText.includes(search);
    });

    if (ratingFilter) {
      filtered = filtered.filter((r: IReview) => r.rating === parseInt(ratingFilter));
    }

    return filtered;
  }, [searchQuery, ratingFilter, reviews]);

  const paginatedReviews = useMemo(() => {
    return filteredReviews.slice(
      (currentPage - 1) * itemsPerPage,
      currentPage * itemsPerPage,
    );
  }, [filteredReviews, currentPage]);

  const totalPages = Math.ceil(filteredReviews.length / itemsPerPage);

  const stats = useMemo(() => {
    if (reviews.length === 0) return { avg: '0.0', positive: 0, negative: 0 };
    const avg = (reviews.reduce((sum: number, r: IReview) => sum + r.rating, 0) / reviews.length).toFixed(1);
    const positive = reviews.filter((r: IReview) => r.rating >= 4).length;
    const negative = reviews.filter((r: IReview) => r.rating <= 2).length;
    return { avg, positive, negative };
  }, [reviews]);

  const handleDelete = async (reviewId: string) => {
    if (window.confirm('Delete this customer feedback permanently?')) {
      try {
        await deleteMutation.mutateAsync(reviewId);
        setIsDetailModalOpen(false);
      } catch (err) {
        // Error handled by mutation toast
      }
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-0.5">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`w-3.5 h-3.5 ${
              i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-700'
            }`}
          />
        ))}
      </div>
    );
  };

  const tableColumns: TableColumn<IReview>[] = [
    {
      key: 'user',
      label: 'Contributor',
      render: (user) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center overflow-hidden">
            {user.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-[10px] font-black text-indigo-400">{user.name[0]}</span>
            )}
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-white leading-none">{user.name}</span>
            <span className="text-[10px] text-gray-500 mt-1">Verified Customer</span>
          </div>
        </div>
      ),
    },
    {
      key: 'rating',
      label: 'Impression',
      render: (v) => renderStars(v),
    },
    {
      key: 'review',
      label: 'Feedback',
      render: (v) => <span className="text-xs text-gray-400 line-clamp-1 italic">"{v}"</span>,
    },
    {
      key: '_id',
      label: 'Actions',
      render: (_, review) => (
        <div className="flex gap-2 justify-end">
          <button
            onClick={() => {
              setSelectedReview(review);
              setIsDetailModalOpen(true);
            }}
            className="px-3 py-1 text-[10px] font-black tracking-widest bg-white/5 border border-white/10 text-white hover:bg-white/10 rounded-lg transition-all"
          >
            FOCUS
          </button>
          <CanAccess requiredRole="admin">
            <button
               onClick={() => handleDelete(review._id!)}
               className="p-1.5 text-red-400 hover:bg-white/5 rounded-lg transition-colors"
            >
               <Trash2 className="w-4 h-4" />
            </button>
          </CanAccess>
        </div>
      ),
    },
  ];

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <Loader className="w-10 h-10 text-indigo-500 animate-spin" />
        <p className="text-gray-400 font-medium tracking-widest uppercase text-xs">Processing Social Proof...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Customer Intelligence</h1>
          <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
            <span className="inline-block w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
            Monitor sentiment and moderate community feedback
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-6 border-white/5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Global Reach</p>
              <p className="text-3xl font-black text-white mt-2">{reviews.length}</p>
              <p className="text-[10px] text-gray-400 mt-1">Total reviews captured</p>
            </div>
            <MessageSquare className="w-10 h-10 text-indigo-500/20" />
          </div>
        </GlassCard>

        <GlassCard className="p-6 border-white/5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Sentiment Score</p>
              <div className="flex items-baseline gap-2 mt-2">
                <p className="text-3xl font-black text-yellow-400">{stats.avg}</p>
                <p className="text-xs text-gray-400 font-bold">/ 5.0</p>
              </div>
              <div className="mt-2">{renderStars(Math.round(parseFloat(stats.avg)))}</div>
            </div>
            <Star className="w-10 h-10 text-yellow-500/20 fill-yellow-500/10" />
          </div>
        </GlassCard>

        <GlassCard className="p-6 border-white/5 group bg-emerald-500/[0.02]">
           <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Brand Advocates</p>
              <p className="text-3xl font-black text-emerald-400 mt-2">{stats.positive}</p>
              <div className="flex items-center gap-1 mt-1 text-[10px] text-emerald-500 font-bold">
                 <TrendingUp className="w-3 h-3" />
                 <span>High satisfaction rate</span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
              <Star className="w-6 h-6 text-emerald-400 fill-emerald-400" />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6 border-white/5 group bg-rose-500/[0.02]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest">Critics</p>
              <p className="text-3xl font-black text-rose-400 mt-2">{stats.negative}</p>
              <div className="flex items-center gap-1 mt-1 text-[10px] text-rose-500 font-bold">
                 <TrendingDown className="w-3 h-3" />
                 <span>Action required</span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-rose-500/10 flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-rose-400" />
            </div>
          </div>
        </GlassCard>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <SearchFilter
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Intelligence search..."
          onClear={() => setSearchQuery('')}
        />
        <FilterSelect
          label="Impression"
          value={ratingFilter}
          onChange={setRatingFilter}
          options={[
            { label: '5 Stars ★★★★★', value: '5' },
            { label: '4 Stars ★★★★☆', value: '4' },
            { label: '3 Stars ★★★☆☆', value: '3' },
            { label: '2 Stars ★★☆☆☆', value: '2' },
            { label: '1 Star ★☆☆☆☆', value: '1' },
          ]}
        />
      </div>

      <GlassCard className="overflow-hidden border-white/5">
        <Table<IReview>
          columns={tableColumns}
          data={paginatedReviews}
          isLoading={isLoading}
        />
        {filteredReviews.length > itemsPerPage && (
          <div className="p-4 border-t border-white/5">
             <Pagination
               currentPage={currentPage}
               totalPages={totalPages}
               onPageChange={setCurrentPage}
               itemsPerPage={itemsPerPage}
               totalItems={filteredReviews.length}
             />
          </div>
        )}
      </GlassCard>

      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title="Feedback Analysis"
        size="lg"
      >
        {selectedReview && (
          <div className="space-y-8 py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div className="space-y-4">
                 <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Contributor</h3>
                 <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/10">
                    <img src={selectedReview.user.avatar || 'https://via.placeholder.com/150'} className="w-20 h-20 rounded-2xl object-cover" alt="User" />
                    <div>
                       <p className="text-xl font-black text-white">{selectedReview.user.name}</p>
                       <p className="text-xs text-indigo-400 font-bold mt-1">Verified Experience</p>
                    </div>
                 </div>
               </div>

                <div className="space-y-4">
                  <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Experience Subject</h3>
                  <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/10">
                     <img src={(selectedReview.menuItem as IMenuItem)?.image?.url || typeof (selectedReview.menuItem as IMenuItem)?.image === 'string' ? ((selectedReview.menuItem as IMenuItem)?.image as unknown as string) : 'https://via.placeholder.com/150'} className="w-20 h-20 rounded-2xl object-cover" alt="Item" />
                     <div>
                        <p className="text-xl font-black text-white">{(selectedReview.menuItem as IMenuItem)?.name}</p>
                        <p className="text-xs text-gray-500 font-bold mt-1">Menu Asset</p>
                     </div>
                  </div>
                </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Sentiment & Text</h3>
              <div className="p-6 bg-white/[0.03] rounded-3xl border border-white/10 relative overflow-hidden">
                 <div className="flex items-center gap-3 mb-4">
                    {renderStars(selectedReview.rating)}
                    <span className="text-xs font-black text-white uppercase tracking-widest">{selectedReview.rating} / 5 SCORE</span>
                 </div>
                 <p className="text-gray-300 text-lg leading-relaxed italic font-medium">"{selectedReview.review}"</p>
              </div>
            </div>

            <CanAccess requiredRole="admin">
              <div className="pt-6 border-t border-white/5 flex gap-4">
                <button
                  onClick={() => handleDelete(selectedReview._id!)}
                  disabled={deleteMutation.isPending}
                  className="flex-1 px-6 py-3 bg-rose-500 text-white font-black text-xs uppercase tracking-widest rounded-xl shadow-lg shadow-rose-500/20 hover:bg-rose-600 transition-all flex items-center justify-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Burn Content
                </button>
              </div>
            </CanAccess>

            <div className="grid grid-cols-2 gap-4">
               <div className="p-3 bg-white/5 rounded-xl text-center">
                  <p className="text-[10px] text-gray-500 font-bold uppercase">Captured At</p>
                  <p className="text-xs font-bold text-white mt-1">{new Date(selectedReview.createdAt!).toLocaleDateString()}</p>
               </div>
               <div className="p-3 bg-white/5 rounded-xl text-center">
                  <p className="text-[10px] text-gray-500 font-bold uppercase">Intelligence ID</p>
                  <p className="text-[10px] font-mono font-bold text-gray-400 mt-1">{selectedReview._id?.substring(0, 12)}</p>
               </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
