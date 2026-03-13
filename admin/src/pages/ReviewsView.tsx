import React, { useState, useEffect } from 'react';
import { Star, Trash2, MessageSquare } from 'lucide-react';
import { GlassCard } from '../components/ui/Cards';
import { Modal } from '../components/Modal';
import { Table, TableColumn } from '../components/Table';
import { SearchFilter, FilterSelect } from '../components/Filters';
import { Alert } from '../components/Alert';
import { Pagination } from '../components/Pagination';
import { reviewService, IReview } from '../services/reviewService';
import { CanAccess } from '../components/CanAccess';

export const ReviewsView = () => {
  const [reviews, setReviews] = useState<IReview[]>([]);
  const [filteredReviews, setFilteredReviews] = useState<IReview[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [ratingFilter, setRatingFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [alert, setAlert] = useState<{ type: 'error' | 'success'; message: string } | null>(null);
  const [selectedReview, setSelectedReview] = useState<IReview | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const itemsPerPage = 10;

  // Fetch reviews
  useEffect(() => {
    fetchReviews();
  }, []);

  // Filter reviews
  useEffect(() => {
    let filtered = reviews.filter((review) =>
      review.user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.menuItem.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.review?.toLowerCase().includes(searchQuery.toLowerCase()),
    );

    if (ratingFilter) {
      filtered = filtered.filter((r) => r.rating === parseInt(ratingFilter));
    }

    setFilteredReviews(filtered);
    setCurrentPage(1);
  }, [searchQuery, ratingFilter, reviews]);

  const fetchReviews = async () => {
    setIsLoading(true);
    try {
      const data = await reviewService.getAllReviews();
      setReviews(data);
      setAlert(null);
    } catch (error) {
      setAlert({ type: 'error', message: 'Failed to load reviews' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (reviewId: string) => {
    if (!confirm('Are you sure you want to delete this review?')) return;

    setIsLoading(true);
    try {
      await reviewService.deleteReview(reviewId);
      setAlert({ type: 'success', message: 'Review deleted successfully' });
      await fetchReviews();
      setIsDetailModalOpen(false);
    } catch (error: any) {
      setAlert({ type: 'error', message: error.response?.data?.message || 'Failed to delete review' });
    } finally {
      setIsLoading(false);
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`w-4 h-4 ${
              i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-600'
            }`}
          />
        ))}
      </div>
    );
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4) return 'bg-green-500/10 text-green-400 border-green-500/20';
    if (rating === 3) return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
    return 'bg-red-500/10 text-red-400 border-red-500/20';
  };

  const paginatedReviews = filteredReviews.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const totalPages = Math.ceil(filteredReviews.length / itemsPerPage);

  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : '0';

  const positiveReviews = reviews.filter((r) => r.rating >= 4).length;
  const negativeReviews = reviews.filter((r) => r.rating <= 2).length;

  const tableColumns: TableColumn<IReview>[] = [
    {
      key: 'user' as any,
      label: 'Reviewer',
      render: (value) => (
        <div className="flex items-center gap-2">
          {value.avatar && (
            <img src={value.avatar} alt={value.name} className="w-8 h-8 rounded-full" />
          )}
          <span className="text-sm font-medium">{value.name}</span>
        </div>
      ),
    },
    {
      key: 'menuItem' as any,
      label: 'Menu Item',
      render: (value) => <span className="text-sm">{value.name}</span>,
    },
    {
      key: 'rating',
      label: 'Rating',
      render: (value) => renderStars(value),
      width: '150px',
    },
    {
      key: 'review',
      label: 'Review',
      render: (value) => <span className="text-xs text-gray-400 line-clamp-2">{value}</span>,
      width: '300px',
    },
    {
      key: 'createdAt',
      label: 'Date',
      render: (value) => new Date(value!).toLocaleDateString(),
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Reviews Management</h1>
        <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
          <span className="inline-block w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
          Monitor and moderate customer reviews
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Total Reviews</p>
              <p className="text-2xl font-bold text-white mt-2">{reviews.length}</p>
            </div>
            <MessageSquare className="w-8 h-8 text-indigo-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Average Rating</p>
              <p className="text-2xl font-bold text-yellow-400 mt-2">{avgRating}</p>
            </div>
            <div className="flex gap-1">
              {renderStars(Math.round(parseFloat(avgRating)))}
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Positive Reviews</p>
              <p className="text-2xl font-bold text-green-400 mt-2">{positiveReviews}</p>
            </div>
            <Star className="w-8 h-8 text-green-400 fill-green-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Negative Reviews</p>
              <p className="text-2xl font-bold text-red-400 mt-2">{negativeReviews}</p>
            </div>
            <Star className="w-8 h-8 text-red-400" />
          </div>
        </GlassCard>
      </div>

      {/* Alert */}
      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <SearchFilter
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search by reviewer, menu item, or review text..."
          onClear={() => setSearchQuery('')}
        />
        <FilterSelect
          label="Rating"
          value={ratingFilter}
          onChange={setRatingFilter}
          options={[
            { label: '5 Stars', value: '5' },
            { label: '4 Stars', value: '4' },
            { label: '3 Stars', value: '3' },
            { label: '2 Stars', value: '2' },
            { label: '1 Star', value: '1' },
          ]}
        />
      </div>

      {/* Table */}
      <GlassCard className="overflow-hidden">
        <Table<IReview>
          columns={tableColumns}
          data={paginatedReviews}
          onRowClick={(review) => {
            setSelectedReview(review);
            setIsDetailModalOpen(true);
          }}
          renderRowActions={(review) => (
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setSelectedReview(review);
                  setIsDetailModalOpen(true);
                }}
                className="px-3 py-1 text-xs bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 rounded-lg transition-colors"
              >
                View
              </button>
              <CanAccess requiredRole="admin">
                <button
                  onClick={() => review._id && handleDelete(review._id)}
                  className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                  title="Delete review"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </CanAccess>
            </div>
          )}
          isLoading={isLoading}
        />
        {filteredReviews.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            itemsPerPage={itemsPerPage}
            totalItems={filteredReviews.length}
          />
        )}
      </GlassCard>

      {/* Review Details Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title="Review Details"
        size="lg"
      >
        {selectedReview && (
          <div className="space-y-6">
            {/* Reviewer Info */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-white uppercase">Reviewer Information</h3>
              <div className="flex items-center gap-4 p-4 bg-white/5 rounded-lg border border-white/10">
                {selectedReview.user.avatar && (
                  <img
                    src={selectedReview.user.avatar}
                    alt={selectedReview.user.name}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                )}
                <div>
                  <p className="text-sm text-gray-400">Name</p>
                  <p className="text-white font-semibold">{selectedReview.user.name}</p>
                </div>
              </div>
            </div>

            {/* Menu Item Info */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-white uppercase">Menu Item</h3>
              <div className="flex items-center gap-4 p-4 bg-white/5 rounded-lg border border-white/10">
                {selectedReview.menuItem.image && (
                  <img
                    src={selectedReview.menuItem.image}
                    alt={selectedReview.menuItem.name}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                )}
                <div>
                  <p className="text-sm text-gray-400">Item Name</p>
                  <p className="text-white font-semibold">{selectedReview.menuItem.name}</p>
                </div>
              </div>
            </div>

            {/* Rating */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-white uppercase">Rating</h3>
              <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                <div className="flex items-center gap-4">
                  <div className="flex gap-2">
                    {renderStars(selectedReview.rating)}
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium border ${getRatingColor(
                      selectedReview.rating,
                    )}`}
                  >
                    {selectedReview.rating} out of 5 stars
                  </span>
                </div>
              </div>
            </div>

            {/* Review Text */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-white uppercase">Review Text</h3>
              <div className="p-4 bg-white/5 rounded-lg border border-white/10 max-h-48 overflow-y-auto custom-scrollbar">
                <p className="text-gray-300 text-sm leading-relaxed">{selectedReview.review}</p>
              </div>
            </div>

            {/* Actions */}
            <CanAccess requiredRole="admin">
              <div className="pt-4 border-t border-white/10 flex gap-2">
                <button
                  onClick={() => selectedReview._id && handleDelete(selectedReview._id)}
                  disabled={isLoading}
                  className="flex-1 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Review
                </button>
              </div>
            </CanAccess>

            {/* Timestamps */}
            <div className="pt-4 border-t border-white/10 text-xs text-gray-500 space-y-1">
              <p>Posted: {new Date(selectedReview.createdAt!).toLocaleString()}</p>
              <p>Last Updated: {new Date(selectedReview.updatedAt!).toLocaleString()}</p>
            </div>
          </div>
        )}
      </Modal>

      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #334155;
          border-radius: 4px;
        }
      `}} />
    </div>
  );
};
