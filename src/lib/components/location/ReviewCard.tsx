import { LocationReview, LocationReviewType } from "@/lib/models/review";
import { Star, StarHalf, User, Smartphone, Map, Plane } from "lucide-react";

interface ReviewCardProps {
  review: LocationReview;
  isTablet?: boolean;
}

export default function ReviewCard({ review, isTablet = false }: ReviewCardProps) {
  const formatDate = (date: Date | string): string => {
    const now = new Date();
    const reviewDate = date instanceof Date ? date : new Date(date);
    const difference = now.getTime() - reviewDate.getTime();
    const days = Math.floor(difference / (1000 * 60 * 60 * 24));

    if (days === 0) {
      return 'Today';
    } else if (days === 1) {
      return 'Yesterday';
    } else if (days < 7) {
      return `${days} days ago`;
    } else if (days < 30) {
      const weeks = Math.floor(days / 7);
      return weeks === 1 ? '1 week ago' : `${weeks} weeks ago`;
    } else if (days < 365) {
      const months = Math.floor(days / 30);
      return months === 1 ? '1 month ago' : `${months} months ago`;
    } else {
      const years = Math.floor(days / 365);
      return years === 1 ? '1 year ago' : `${years} years ago`;
    }
  };

  const getReviewTypeColor = (type: LocationReviewType): string => {
    switch (type) {
      case LocationReviewType.GOOGLE:
        return 'text-green-500 border-green-500/30 bg-green-500/10';
      case LocationReviewType.TRIPADVISOR:
        return 'text-teal-500 border-teal-500/30 bg-teal-500/10';
      case LocationReviewType.APP:
        return 'text-blue-500 border-blue-500/30 bg-blue-500/10';
      default:
        return 'text-gray-500 border-gray-500/30 bg-gray-500/10';
    }
  };

  const getReviewTypeIcon = (type: LocationReviewType) => {
    const iconSize = isTablet ? 14 : 12;
    switch (type) {
      case LocationReviewType.GOOGLE:
        return <Map size={iconSize} />;
      case LocationReviewType.TRIPADVISOR:
        return <Plane size={iconSize} />;
      case LocationReviewType.APP:
        return <Smartphone size={iconSize} />;
      default:
        return <User size={iconSize} />;
    }
  };

  const getReviewTypeName = (type: LocationReviewType): string => {
    switch (type) {
      case LocationReviewType.GOOGLE:
        return 'Google';
      
      case LocationReviewType.APP:
        return 'App';
      default:
        return 'Unknown';
    }
  };

  const renderStarRating = (rating: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      const isFilled = i <= rating;
      const isHalfFilled = i - 0.5 <= rating && i > rating;
      
      stars.push(
        <span key={i}>
          {isFilled ? (
            <Star size={isTablet ? 15 : 12} className="fill-amber-400 text-amber-400" />
          ) : isHalfFilled ? (
            <StarHalf size={isTablet ? 15 : 12} className="fill-amber-400 text-amber-400" />
          ) : (
            <Star size={isTablet ? 15 : 12} className="text-gray-400" />
          )}
        </span>
      );
    }
    return stars;
  };

  return (
    <div className={`bg-white/5 backdrop-blur-sm rounded-xl border border-white/8 ${isTablet ? 'p-4' : 'p-3'}`}>
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div className={`${isTablet ? 'w-12 h-12' : 'w-10 h-10'} rounded-full bg-gray-600 flex items-center justify-center overflow-hidden`}>
           
        {review.user.profile_picture ? (
            <img
              src= {review.user.profile_picture}
              alt={`${review.user.first_name} ${review.user.last_name}`}
              className="w-full h-full object-cover"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
                target.nextElementSibling?.classList.remove('hidden');
              }}
            />
          ) : null}
          {review.user.profile_photo ? (
            <img
              src= {review.user.profile_photo}
              alt={`${review.user.first_name} ${review.user.last_name}`}
              className="w-full h-full object-cover"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
                target.nextElementSibling?.classList.remove('hidden');
              }}
            />
          ) : null}
          <User size={isTablet ? 24 : 20} className={`text-white ${review.user.profile_photo ? 'hidden' : ''}`} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex-1 min-w-0 ">
              <h4 className={`font-bold text-white capitalize ${isTablet ? 'text-[14px]' : 'text-[12px]'} truncate`}>
               
                {` ${review.type=="google"?review.user!.name : review.user.first_name } `.trim() }
              </h4>
              <div className="flex items-center gap-2 mt-1">
                <div className="flex items-center gap-1">
                  {renderStarRating(review.rating)}
                </div>
                <span className={`text-[#D1D5DB] ${isTablet ? 'text-[12px]' : 'text-[11px]'}`}>
                  {formatDate(review.date)}
                </span>
              </div>
            </div>
            
            {/* Review Type Badge */}
            <div className={`flex items-center gap-1 px-2 py-1 rounded-lg border ${getReviewTypeColor(review.type)} ${isTablet ? 'text-[11px]' : 'text-[10px]'} font-semibold`}>
              {getReviewTypeIcon(review.type)}
              <span>{getReviewTypeName(review.type)}</span>
            </div>
          </div>

          {/* Review Text */}
         
        </div>
      </div>
      <p className={`px-2 pt-2 text-[#D1D5DB] leading-relaxed ${isTablet ? 'text-[14px]' : 'text-[12px]'}`}>
            {review.review_text}
          </p>
    </div>
  );
}
