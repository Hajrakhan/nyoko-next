"use client";
import { useState, useEffect, useCallback } from "react";
import { LocationReview, LocationReviewSummary } from "@/lib/models/review";
import { ReviewService } from "@/lib/services/review-service";
import ReviewCard from "./ReviewCard";
import ReviewSummaryCard from "./ReviewSummaryCard";
import AddReviewDialog from "./AddReviewDialog";
import { Star, Plus, RefreshCw, MessageSquare, } from "lucide-react";
import { AuthTokenService } from "@/lib/services/auth_service";
import { useRouter } from "next/navigation";

interface ReviewSectionProps {
  locationId: string;
  googlePlacesId?: string;
  isTablet?: boolean;
}


export default function ReviewSection({ locationId, googlePlacesId, isTablet = false }: ReviewSectionProps) {
  const [reviews, setReviews] = useState<LocationReview[]>([]);
  const [allReviews, setAllReviews] = useState<LocationReview[]>([]);
  const [reviewSummary, setReviewSummary] = useState<LocationReviewSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isAddReviewOpen, setIsAddReviewOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  const router = useRouter();

  useEffect(() => {
    const token = AuthTokenService.getToken();
    const userId = AuthTokenService.getId();
    setIsAuthenticated(!!token);
    setUserId(userId);
  }, []);
  const fetchReviews = useCallback(async () => {
    setIsLoading(true);
    setError("");
    
    try {
      console.log(locationId,"location idddd")
      const { reviews: fetchedReviews, summary } = await ReviewService.fetchAllReviews(
        locationId, 
        googlePlacesId
      );
      
      setAllReviews(fetchedReviews);
      setReviewSummary(summary);
      
      // Apply current filter
      const filteredReviews = ReviewService.filterReviewsByType(fetchedReviews, 'all' );
      setReviews(filteredReviews);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred while fetching reviews");
    } finally {
      setIsLoading(false);
    }
  }, [locationId, googlePlacesId, ]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);


  const getFilteredReviews = (): LocationReview[] => {
    return reviews; // Reviews are already filtered by the selected tab
  };

  const handleSubmitReview = async (rating: number, reviewText?: string): Promise<boolean> => {
    try {
      const success = await ReviewService.submitReview(
        locationId,
        rating,
        reviewText,
        googlePlacesId
      );

      if (success) {
        // Refresh reviews after successful submission
        await fetchReviews();
        return true;
      }
      return false;
    } catch (err) {
      console.error("Error submitting review:", err);
      return false;
    }
  };

  const userHasReviewed = userId && ReviewService.hasUserReviewed(allReviews, userId);


  return (
    <div className="mb-10">
      {/* Reviews Header */}
      <div className="flex items-center justify-between mb-2">
       
      <div className="">
                      <h3 className="text-[22px] font-semibold text-white">Reviews</h3>
                      <p className="text-gray-400 text-[14px]">What others say about this location</p>
                    </div>
        
        {/* Rating Display */}
        {reviewSummary && (
          <div className="flex items-center gap-2">
            <Star size={isTablet ? 20 : 16} className="fill-amber-400 text-amber-400" />
            <span className={`font-bold text-white ${isTablet ? 'text-lg' : 'text-base'}`}>
              {reviewSummary.averageRating.toFixed(1)}
            </span>
            <span className={`text-[#D1D5DB] ${isTablet ? 'text-base' : 'text-sm'}`}>
              ({reviewSummary.totalReviews})
            </span>
          </div>
        )}
      </div>

      {/* Add Review Button */}
      <div className="flex justify-end mb-3">
        { !userHasReviewed && (
          <button
            onClick={
              
              () => {
                if(isAuthenticated){
                  setIsAddReviewOpen(true);
                } else {
                 
                    const query = googlePlacesId ? `?place_id=${googlePlacesId}` : "";
                    const currentUrl = `/location/${locationId}${query}`;
                    const redirectUrl = encodeURIComponent(currentUrl);
                    router.push(`/login?redirect=${redirectUrl}`);
                    setIsAddReviewOpen(true);
                   
                }
              }}
            className={`px-2 sm:px-3 flex items-center gap-2 bg-[var(--kBlueColor)]  text-white font-semibold rounded-full transition-colors ${isTablet ? 'px- py-2 text-sm' : 'px-3 py-2 text-xs'}`}
          >
            <Plus size={isTablet ? 18 : 16} />
            Add Review
          </button>
        )}
      </div>

      {/* Review Summary Card */}
      {reviewSummary && (
        <div className="mb-5 ">
          <ReviewSummaryCard summary={reviewSummary} isTablet={isTablet} />
        </div>
      )}

      {/* Reviews List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <RefreshCw className="w-8 h-8 text-[var(--kBlueColor)] animate-spin" />
          <span className="ml-3 text-[#D1D5DB]">Loading reviews...</span>
        </div>
      ) : error ? (
        <div className="text-center py-8">
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-6">
            <MessageSquare className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <p className="text-red-400 font-medium mb-4">{error}</p>
            <button
              onClick={fetchReviews}
              className="bg-green-600 hover:bg-green-700 text-white font-semibold px-4 py-2 rounded-lg transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {getFilteredReviews().length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="w-12 h-12 text-[#D1D5DB] mx-auto mb-4" />
              <p className="text-[#D1D5DB] font-medium">No reviews found</p>
              
            </div>
          ) : (
            getFilteredReviews().map((review) => (
              <ReviewCard key={review.id} review={review} isTablet={isTablet} />
            ))
          )}
        </div>
      )}

      {/* Add Review Dialog */}
      <AddReviewDialog
        locationId={locationId}
        googlePlacesId={googlePlacesId}
        isOpen={isAddReviewOpen}
        onClose={() => setIsAddReviewOpen(false)}
        onSubmit={handleSubmitReview}
        isTablet={isTablet}
      />
    </div>
  );
}
