import { Card } from "@/lib/components/ui/card";
import { cn } from "@/lib/utils/utils";
import Image from "next/image";
import { LocationOn } from "@mui/icons-material";
import { Camera, Bookmark, X, Star } from "lucide-react";
import React from "react";

interface LocationCardProps {
  name: string;
  address: string;
  image?: string;
  rating?: number;
  credits?: string;
  onClick?: () => void;
  locationId?: string | number;
  onSave?: (locationId: string | number) => void;
  showSaveButton?: boolean;
  smallCard?: boolean;
  onClose?: () => void;
  totalReviews?: number;
}

const LocationCard: React.FC<LocationCardProps> = ({
  name,
  address,
  image,
  rating  ,
  totalReviews,
  credits,
  onClick,
  locationId,
  onSave,
  showSaveButton = false,
  smallCard = false,
  onClose,
}) => {
  const handleSaveClick = (e: React.MouseEvent) => {
  e.stopPropagation(); // stops Card onClick
    if (locationId && onSave) {
     
      onSave(locationId);
    }

  };

  const imageHeight = smallCard ? 110 : 210;
  const cardPadding = smallCard ? "p-3" : "p-4";
  const nameTextSize = smallCard ? "text-sm" : "text-base md:text-lg";

  return (
    <Card
      onClick={onClick}
      className={cn(
        "group bg-[#18181B] rounded-2xl overflow-hidden flex flex-col  cursor-pointer border-none shadow-2xl transition-transform duration-200 hover:scale-[1.025] hover:shadow-3xl relative",
        smallCard && "max-w-[280px]"
      )}
    >
      {/* Image Section - fixed height */}
      <div
        className="relative w-full flex-shrink-0"
        style={{ height: `${imageHeight}px` }}
      >
        {image ? (
          <Image
            src={image}
            alt={name}
            fill
            className="object-cover w-full h-full transition group-hover:brightness-100"
            sizes="(max-width: 768px) 100vw, 70vw"
          />
         ):
         (
          <div className="relative w-full flex-shrink-0" style={{ height: "210px" }}>
            <div className="absolute inset-0 flex items-center justify-center">
              <LocationOn className="w-10 h-10 text-gray-400" />
            </div>
          </div>
         )
         
         }
        

         
        {/* Save button overlay */}
        {showSaveButton && locationId && onSave && (
          <button
            onClick={handleSaveClick}
            className={cn(
              "p-2 bg-black/70 backdrop-blur-sm rounded-full hover:bg-black/90 transition-colors z-10",
              smallCard ? "absolute top-2 left-2" : "absolute top-2 right-2"
            )}
            aria-label="Save location"
          >
            <Bookmark className="w-5 h-5 text-white" />
          </button>
        )}

        {smallCard && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClose?.();
            }}
            className="absolute top-2 right-2 p-2 bg-black/70 backdrop-blur-sm rounded-full hover:bg-black/90 transition-colors z-10"
            aria-label="Close card"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        )}
        {/* Credits overlay on image */}
        {credits && (
          <div className="absolute bottom-2 right-2 bg-black/70 backdrop-blur-sm text-white px-2 py-1 rounded-lg text-xs font-medium flex items-center gap-1 shadow-lg border border-white/10">
            <Camera className="w-3 h-3" />
            <span className="truncate max-w-[120px]">{credits}</span>
          </div>
        )}
      </div>
      {/* Content Section */}
      <div className={cn("flex flex-col w-full flex-1", cardPadding)}>
        <div className="flex flex-row justify-between">
        <div className={cn("font-bold text-white drop-shadow-sm line-clamp-2 mb-2", nameTextSize)}>
          {name}
        </div>
        <div className="flex items-center gap-1">
            <Star size={16} className="fill-amber-400 text-amber-400" />
          <span className="font-bold text-white text-base">
            {rating !== undefined ? rating.toFixed(1) : "--"}
            </span>
          <span className="text-[#D1D5DB] text-sm">
            ({totalReviews ?? 0})
            </span>
          </div>
        </div>
        
       
       
        <div className="flex items-center gap-1 text-xs text-[var(--kBodyTextColor)] mt-auto">
          <LocationOn sx={{ fontSize: 16 }} />
          <span className="font-medium line-clamp-2 overflow-hidden text-ellipsis">
            {address}
          </span>
        </div>
      </div>
    </Card>
  );
};

export default LocationCard;

