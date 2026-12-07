import { LocationReviewSummary,  } from "@/lib/models/review";
import { Star, StarHalf, } from "lucide-react";

interface ReviewSummaryCardProps {
  summary: LocationReviewSummary;
  isTablet?: boolean;
}

export default function ReviewSummaryCard({ summary, isTablet = false }: ReviewSummaryCardProps) {
  const renderStarRating = (rating: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      const isFilled = i <= rating;
      const isHalfFilled = i - 0.5 <= rating && i > rating;
      
      stars.push(
        <span key={i}>
          {isFilled ? (
            <Star size={isTablet ? 25 : 20} className="fill-amber-400 text-amber-400" />
          ) : isHalfFilled ? (
            <StarHalf size={isTablet ? 25 : 20} className="fill-amber-400 text-amber-400" />
          ) : (
            <Star size={isTablet ? 25 : 20} className="text-gray-400" />
          )}
        </span>
      );
    }
    return stars;
  };

  const renderRatingDistribution = () => {
    return [5, 4, 3, 2, 1].map((rating) => {
      const count = summary.ratingDistribution[rating] || 0;
      const percentage = summary.totalReviews > 0 ? (count / summary.totalReviews) * 100 : 0;

      return (
        <div key={rating} className="flex items-center gap-2 mb-2 ">
          <span className={`font-semibold text-white ${isTablet ? 'text-base' : 'text-sm'} w-3`}>
            {rating}
          </span>
          <Star size={isTablet ? 20 : 16} className="fill-amber-400 text-amber-400" />
          <div className="flex-1 bg-white/10 rounded-full h-[5px] overflow-hidden">
            <div
              className="h-full bg-amber-400 rounded-full transition-all duration-300"
              style={{ width: `${percentage}%` }}
            />
          </div>
          <span className={`text-[#D1D5DB] ${isTablet ? 'text-sm' : 'text-xs'} w-8 text-right`}>
            {count}
          </span>
        </div>
      );
    });
  };

  return (
    <div className={`bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 ${isTablet ? 'p-6' : 'p-4'}`}>
      {/* Overall Rating */}
      <div className="mb-4">
        <div className="flex flex-row justify-between">
       <div>
       <h4 className={`font-semibold text-white  ${isTablet ? 'text-base' : 'text-sm'}`}>
          Rating Distribution
        </h4>
        <span className={`text-[#D1D5DB] text-[12px]`}>
          Based on {summary.totalReviews} review{summary.totalReviews !== 1 ? 's' : ''}
        </span>
       </div>
       <div>
       <div className="flex items-center gap-3 ">
        <div className="flex items-center gap-1">
          {renderStarRating(summary.averageRating)}
        </div>
        <span className={`font-bold text-white ${isTablet ? 'text-[16px]' : 'text-[14px]'}`}>
          {summary.averageRating.toFixed(1)}
        </span>
        <span className={`text-[#D1D5DB] ${isTablet ? 'text-[14px' : 'text-[12px]'}`}>
          out of 5
        </span>
        </div>
       
       </div>
        </div>
      </div>

      
     

      {/* Review Type Distribution */}
     

      {/* Rating Distribution */}
      <div className="space-y-1">
      
        {renderRatingDistribution()}
      </div>
    </div>
  );
}
