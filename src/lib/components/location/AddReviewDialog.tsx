"use client";
import { useState } from "react";
import { X, Star } from "lucide-react";

interface AddReviewDialogProps {
  locationId: string;
  googlePlacesId?: string;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (rating: number, reviewText?: string) => Promise<boolean>;
  isTablet?: boolean;
}

export default function AddReviewDialog({
  
  isOpen,
  onClose,
  onSubmit,
  isTablet = false
}: AddReviewDialogProps) {
  const [selectedRating, setSelectedRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (selectedRating === 0) {
      setError("Please select a rating");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const success = await onSubmit(
        selectedRating,
        reviewText.trim() || undefined
      );

      if (success) {
        // Reset form
        setSelectedRating(0);
        setReviewText("");
        onClose();
      } else {
        setError("Failed to submit review. Please try again.");
      }
    } catch (err) {
      console.error("Error submitting review:", err);
      setError("An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setSelectedRating(0);
      setReviewText("");
      setError("");
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className={`bg-[var(--popupColor)] rounded-2xl border border-white/10 w-full max-w-md max-h-[90vh] overflow-y-auto ${isTablet ? 'max-w-lg' : ''}`}>
        <div className={`${isTablet ? 'p-6' : 'p-5'}`}>
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h2 className={`font-bold text-white ${isTablet ? 'text-2xl' : 'text-xl'}`}>
              Add Review
            </h2>
            <button
              onClick={handleClose}
              disabled={isSubmitting}
              className="text-[#D1D5DB] hover:text-white transition-colors disabled:opacity-50"
            >
              <X size={isTablet ? 24 : 20} />
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {/* Rating Section */}
          <div className="mb-4">
            <label className={`block font-semibold text-white mb-3 ${isTablet ? 'text-lg' : 'text-base'}`}>
              Rating
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => setSelectedRating(rating)}
                  disabled={isSubmitting}
                  className="transition-colors disabled:opacity-50"
                >
                  <Star
                    size={isTablet ? 32 : 28}
                    className={
                      rating <= selectedRating
                        ? "fill-amber-400 text-amber-400"
                        : "text-white/30 hover:text-amber-400/50"
                    }
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Review Text Section */}
          <div className="mb-6">
            <label className={`block font-semibold text-white mb-3 ${isTablet ? 'text-lg' : 'text-base'}`}>
              Review (Optional)
            </label>
            <div className="bg-[var(--kCardsColor)] rounded-lg border border-white/10">
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Share your experience..."
                maxLength={500}
                rows={4}
                disabled={isSubmitting}
                className={`w-full bg-transparent text-white placeholder-[#D1D5DB] resize-none border-none outline-none ${isTablet ? 'p-4 text-base' : 'p-3 text-sm'} disabled:opacity-50`}
              />
            </div>
            <div className="flex justify-between items-center mt-2">
              <span className="text-xs text-[#D1D5DB]">
                {reviewText.length}/500 characters
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleClose}
              disabled={isSubmitting}
              className={`flex-1 border border-white/20 text-[#D1D5DB] hover:text-white hover:border-white/40 transition-colors rounded-lg font-semibold disabled:opacity-50 ${isTablet ? 'py-4 text-base' : 'py-3 text-sm'}`}
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || selectedRating === 0}
              className={`flex-1 bg-white/80 hover:bg-white text-black font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${isTablet ? 'py-4 text-base' : 'py-3 text-sm'}`}
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Submitting...
                </div>
              ) : (
                "Submit Review"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
