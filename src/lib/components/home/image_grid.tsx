import { UserService } from "@/lib/services/user-apis";
import { useCallback, useEffect, useRef, useState } from "react";
import GridLoader from "./photographer-loadin-card";
import { Category } from "@/lib/models/search-data";
import { ImageViewer } from "../common-components/image-viewer";
import ImageComponent from "./image-component";
import { CategoryImagesModel } from "@/lib/models/category_images";
import AnalyticsService from "@/lib/services/analytics-service";

// New ImageGrid component
export const ImageGrid = ({ 
    selectedCategory,
    isMobile
  }: { 
    selectedCategory: Category | null,
    isMobile: boolean
  }) => {
    const [homeData, setHomeData] = useState<CategoryImagesModel[] | undefined>(undefined);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [loading, setLoading] = useState(false);
    const observer = useRef<IntersectionObserver | null>(null);

  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  
    const fetchMorePosts = async () => {
      if (!hasMore || loading) return;
      setLoading(true);
      
      try {
        const res = selectedCategory && selectedCategory.id !== -1
          ? await UserService.getImages(selectedCategory.name, page)
          : await UserService.getImages('Lifestyle', page);
        
        setHomeData((prev) => prev ? {
          ...prev,
          results: [...prev, ...res]
        } : res);
        setHasMore(res.length === 20);
        setPage((prev) => prev + 1);
      } catch (error) {
        console.error("Error fetching more data:", error);
      } finally {
        setLoading(false);
      }
    };
  
    const lastPostElementRef = useCallback((node: HTMLDivElement) => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();
  
      observer.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            fetchMorePosts();
          }
        },
        { threshold: 1.0 }
      );
  
      if (node) observer.current.observe(node);
    }, [loading]);
  
    // Reset state when category changes
    useEffect(() => {
      const fetchInitialImages = async () => {
        setLoading(true);
        try {
          const data = selectedCategory && selectedCategory.id !== -1
            ? await UserService.getImages(selectedCategory.name, 0)
            : await UserService.getImages("", 0);
          setHomeData(data);
          setHasMore(data.length === 20);
          setPage(1);
        } catch (error) {
          console.error("Error fetching images:", error);
        } finally {
          setLoading(false);
        }
      };
  
      fetchInitialImages();
    }, [selectedCategory]);
  
    const handlePreviousImage = () => {
        if (!homeData || !selectedImage) return;
        
        const currentIndex = homeData!.findIndex(
          (img) => img.file.file === selectedImage
        );
        
        if (currentIndex === -1) return;
    
        const previousIndex = currentIndex > 0 
          ? currentIndex - 1 
          : homeData!.length - 1;
        
        const previousImage = homeData[previousIndex];
        if (previousImage?.file) {
          setSelectedImage(previousImage.file.file);
          
          // Track navigation
          AnalyticsService.trackButtonClick("image_viewer_previous", "navigation", {
            image_id: previousImage.file.id,
            viewer_position: previousIndex + 1,
            total_images: homeData.length,
          });
        }
      };
    
      const handleNextImage = () => {
        if (!homeData || !selectedImage) return;
        
        const currentIndex = homeData.findIndex(
          (img) => img.file.file === selectedImage
        );
        
        if (currentIndex === -1) return;
        
        const nextIndex = currentIndex < homeData.length - 1 
          ? currentIndex + 1 
          : 0;
        
        const nextImage = homeData[nextIndex];
        if (nextImage?.file) {
          setSelectedImage(nextImage.file.file);
          
          // Track navigation
          AnalyticsService.trackButtonClick("image_viewer_next", "navigation", {
            image_id: nextImage.file.id,
            viewer_position: nextIndex + 1,
            total_images: homeData.length,
          });
        }
      };
    
      const handleCloseViewer = () => {
        if (selectedImage) {
          // Track viewer close
          const currentImage = homeData?.find(
            (img) => img.file.file === selectedImage
          );
          AnalyticsService.trackButtonClick("image_viewer_close", "navigation", {
            image_id: currentImage?.file.id,
          });
        }
        setSelectedImage(null);
      };


      if (typeof window !== 'undefined')
    return (
      <>
        <div 
          style={{paddingInline: isMobile ? "20px" : "120px"}}
          className="columns-2 sm:columns-2 md:columns-3 lg:columns-5 sm:gap-4 gap-2 space-y-2 sm:space-y-4 bg-[#0A0A0A]"
        >
          {homeData?.map((image) => (
            <div ref={lastPostElementRef} key={image.id}>
              <ImageComponent 
              showCategory={true}
                onClick={() => setSelectedImage(image.file.file)}
                isBookmarked={image.is_bookmarked ?? false}
                imageData={image}
              />
            </div>
          ))}
        </div>
        {loading && <GridLoader/>}
        {selectedImage && (
          <ImageViewer
            images={homeData ??[]} 
            selectedImage={selectedImage}
            onClose={handleCloseViewer}
            onPrevious={handlePreviousImage}
            onNext={handleNextImage}
            onThumbnailClick={setSelectedImage}
          />
        )}

      </>
    );
  };
  