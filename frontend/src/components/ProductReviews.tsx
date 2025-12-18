import React, { useEffect, useState } from "react";
import { apiClient, Product } from "../services/api";
import { Star, User, Calendar, Send } from "lucide-react";

interface Props {
  productId: string;
  onReviewChange?: () => void;
}

interface Review {
  _id: string;
  rating: number;
  title: string;
  comment: string;
  user: {
    firstName: string;
    lastName: string;
  };
  createdAt: string;
}

const ProductReviews: React.FC<Props> = ({ productId, onReviewChange }) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [newReview, setNewReview] = useState({ 
    rating: 5, 
    title: "", 
    comment: "" 
  });
  const [hoverRating, setHoverRating] = useState(0);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const product = await apiClient.getProduct(productId);
      setReviews(product.reviewCount > 0 ? product.reviews || [] : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReview.title.trim() || !newReview.comment.trim()) return;
    
    try {
      setSubmitting(true);
      await apiClient.addProductReview(productId, newReview);
      setNewReview({ rating: 5, title: "", comment: "" });
      setShowForm(false);
      fetchReviews();
      onReviewChange?.();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const StarRating: React.FC<{ 
    rating: number; 
    onRatingChange?: (rating: number) => void;
    size?: 'sm' | 'md' | 'lg';
    readonly?: boolean;
  }> = ({ rating, onRatingChange, size = 'md', readonly = false }) => {
    const sizes = {
      sm: 'h-3 w-3',
      md: 'h-4 w-4',
      lg: 'h-5 w-5'
    };

    return (
      <div className="flex space-x-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => !readonly && onRatingChange?.(star)}
            onMouseEnter={() => !readonly && setHoverRating(star)}
            onMouseLeave={() => !readonly && setHoverRating(0)}
            disabled={readonly}
            className={`transition-colors ${readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110'}`}
          >
            <Star
              className={`${sizes[size]} ${
                star <= (hoverRating || rating)
                  ? "text-yellow-400 fill-current"
                  : "text-gray-300"
              } transition-colors`}
            />
          </button>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-sm text-gray-600">Loading reviews...</span>
      </div>
    );
  }

  return (
    <div className="mt-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Customer Reviews</h3>
          <p className="text-sm text-gray-600 mt-1">
            {reviews.length} review{reviews.length !== 1 ? 's' : ''}
          </p>
        </div>
        
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <Send className="h-4 w-4" />
            <span>Write Review</span>
          </button>
        )}
      </div>

      {/* Review Form */}
      {showForm && (
        <div className="bg-gray-50 rounded-xl p-4 mb-6 border border-gray-200">
          <h4 className="text-sm font-semibold text-gray-900 mb-3">Write Your Review</h4>
          <form onSubmit={handleSubmit} className="space-y-3">
            {/* Star Rating */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-2">
                Your Rating *
              </label>
              <div className="flex items-center space-x-3">
                <StarRating 
                  rating={newReview.rating} 
                  onRatingChange={(rating) => setNewReview({ ...newReview, rating })}
                  size="lg"
                />
                <span className="text-sm text-gray-600">
                  {newReview.rating} star{newReview.rating !== 1 ? 's' : ''}
                </span>
              </div>
            </div>

            {/* Review Title */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Review Title *
              </label>
              <input
                type="text"
                value={newReview.title}
                onChange={(e) => setNewReview({ ...newReview, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Summarize your experience in a few words"
                required
              />
            </div>

            {/* Review Comment */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Your Review *
              </label>
              <textarea
                value={newReview.comment}
                onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Share your experience with this product. What did you like or dislike?"
                required
              />
            </div>

            {/* Submit Buttons */}
            <div className="flex space-x-2">
              <button
                type="submit"
                disabled={submitting || !newReview.title.trim() || !newReview.comment.trim()}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
              >
                {submitting ? (
                  <>
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-3 w-3" />
                    <span>Submit Review</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setNewReview({ rating: 5, title: "", comment: "" });
                }}
                className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:border-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reviews List */}
      <div className="space-y-4">
        {reviews.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Star className="h-6 w-6 text-gray-400" />
            </div>
            <p className="text-gray-500 text-sm">No reviews yet</p>
            <p className="text-gray-400 text-xs mt-1">Be the first to share your thoughts!</p>
          </div>
        ) : (
          reviews.map((review) => (
            <div 
              key={review._id} 
              className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-sm transition-shadow"
            >
              {/* Review Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <User className="h-4 w-4 text-blue-600" />
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-900 block">
                      {review.user.firstName} {review.user.lastName}
                    </span>
                    <div className="flex items-center space-x-2 mt-1">
                      <StarRating rating={review.rating} readonly size="sm" />
                      <span className="text-xs text-gray-500">
                        {formatDate(review.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Review Content */}
              <div>
                <h4 className="text-sm font-semibold text-gray-900 mb-2">
                  {review.title}
                </h4>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {review.comment}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Load More (if needed) */}
      {reviews.length > 5 && (
        <div className="text-center mt-6">
          <button className="text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors">
            Load More Reviews
          </button>
        </div>
      )}
    </div>
  );
};

export default ProductReviews;