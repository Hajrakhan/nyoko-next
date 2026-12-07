import FavoriteBorderRounded from "@mui/icons-material/FavoriteBorderRounded";
import FavoriteRounded from "@mui/icons-material/FavoriteRounded";
import {  useEffect, useState } from "react";
import { UserService } from "@/lib/services/user-apis";
import { AuthTokenService } from "@/lib/services/auth_service";
import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { Button } from "../ui/buttons";
import { CategoryImagesModel, } from "@/lib/models/category_images";
import AnalyticsService from "@/lib/services/analytics-service";
interface ImageComponentProps {
  imageData: CategoryImagesModel;
  isBookmarked: boolean;
  showCategory: boolean;
  onClick: () => void;
  onUnbookmark?: () => void;
}

const ImageComponent: React.FC<ImageComponentProps> = ({
  imageData,
  isBookmarked,
  showCategory,
  onClick,
  onUnbookmark
}) => {

  const [bookmarked, setBookmarked] = useState(isBookmarked);
  const token = AuthTokenService.getToken();

  // Sync state with props when they change
  useEffect(() => {
    setBookmarked(isBookmarked);
  }, [isBookmarked]);

  const handleBookmarkToggle = async (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent Link navigation on click
    e.stopPropagation(); // Stop event from bubbling up to parent

    const success = await UserService.toggleBookmark(imageData.file.id);
    if (success["success"]) {
      const newBookmarkState = !bookmarked;
      setBookmarked(newBookmarkState);
      
      // Track bookmark action
      AnalyticsService.trackButtonClick(
        newBookmarkState ? "bookmark_add" : "bookmark_remove",
        "profile",
        {
          image_id: imageData.file.id,
          category_id: imageData.category?.id,
          category_name: imageData.category?.name,
        }
      );
      
      // If unbookmarked and callback exists, notify parent
      if (bookmarked && onUnbookmark) {
        onUnbookmark();
      }
    }
  };
 
  return (
    <div
      key={imageData.id}
      className={`relative  break-inside-avoid group cursor-pointer rounded-[7px] overflow-hidden border border-white/10 shadow-lg transition-transform duration-300  hover:shadow-2xl hover:-translate-y-1`}
      onClick={() => {
        AnalyticsService.trackButtonClick("image_click", "navigation", {
          image_id: imageData.file.id,
          category_id: imageData.category?.id,
          category_name: imageData.category?.name,
        });
        onClick();
      }}
    >
      <div 
        className="absolute top-3 right-3 z-20 cursor-pointer" 
        onClick={handleBookmarkToggle}
      >
        {token ? (
          bookmarked ? (
            <FavoriteRounded style={{ color: "#ff3b3b", fontSize: 28, filter: 'drop-shadow(0 1px 4px #0008)' }} />
          ) : (
            <FavoriteBorderRounded style={{ color: "#fff", fontSize: 28, filter: 'drop-shadow(0 1px 4px #0008)' }} />
          )
        ) : null}
      </div>
      <Image
              src={imageData.file.file ?? ""}
              alt="Portfolio"
              width={500}
              height={500}
              className={`w-full h-auto object-cover transition-transform duration-500 group-hover:scale-105 ${
                "rounded-[7]" 
              }`}
            />
    
      {/* Gradient overlay and hover content */}
      <div className="absolute inset-0 flex flex-col justify-end w-full bg-gradient-to-t from-black/70 via-black/30 
      to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 z-10 rounded-[7px]">
        <div className="w-full px-0 pb-4">
         {
          showCategory && (
            <span className="block w-full text-white text-[16px] font-bold drop-shadow-lg shadow-black/80 px-5">
            {imageData.category?.name || ''}
          </span>
          )
         }
          <div className="w-full flex px-4 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                AnalyticsService.trackButtonClick("view_image_button", "navigation", {
                  image_id: imageData.file.id,
                  category_id: imageData.category?.id,
                  category_name: imageData.category?.name,
                });
                onClick();
              }}
              className="px-10 border-white/30 bg-white/10 text-[12px] text-white font-semibold rounded-[7px] shadow-md backdrop-blur-md hover:bg-white/20 
              hover:text-white/90 transition-all duration-300 flex items-center justify-center gap-2"
            >
              <ImageIcon className="w-5 h-5 mr-1" />
              View Image
            </Button>
          </div>
        </div>
      </div>
      {/* Image Viewer Modal */}
     
    </div>
    
  );
};

export default ImageComponent;
