"use client";

import { useState } from "react";
import Image from "next/image";
import { Plus, Play, Video as VideoIcon, Trash2, Loader2 } from "lucide-react";
import { MySubmissionList } from "@/lib/models/my-submissions";
import { ImageViewer } from "@/lib/components/common-components/image-viewer";
import { VideoPlayer } from "./video-player";
import { CategoryImagesModel } from "@/lib/models/category_images";
import { useRouter } from "next/navigation";
import { ApiService } from "@/lib/utils/functions/api_manager";
import { showToast } from "@/lib/utils/toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/lib/components/ui/dialog";
import { Button } from "@/lib/components/ui/button";

interface AlbumGridProps {
  albums: MySubmissionList[];
  showUploadButton?: boolean;
  onUploadClick?: () => void;
  onDelete?: (albumId: number) => void;
}

export function AlbumGrid({ 
  albums, 
  showUploadButton = true,
  onUploadClick,
  onDelete
}: AlbumGridProps) {
  const router = useRouter();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<MySubmissionList | null>(null);
  const [deletingIds, setDeletingIds] = useState<Set<number>>(new Set());
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [albumToDelete, setAlbumToDelete] = useState<MySubmissionList | null>(null);


  // Filter images and videos
  const imageAlbums = albums.filter(
    (album) => !album.type || album.type.toLowerCase() !== "video"
  );
  const videoAlbums = albums.filter(
    (album) => album.type && album.type.toLowerCase() === "video"
  );

  const handleImageClick = (imageUrl: string) => {
    setSelectedImage(imageUrl);
  };

  const handleVideoClick = (album: MySubmissionList) => {
    if (!album.video_url || album.video_url.trim() === "") {
      return;
    }
    setSelectedVideo(album);
  };

  const handleCloseViewer = () => {
    setSelectedImage(null);
  };

  const handleCloseVideoPlayer = () => {
    setSelectedVideo(null);
  };

  const handlePreviousImage = () => {
    if (!imageAlbums || !selectedImage) return;

    const currentIndex = imageAlbums.findIndex(
      (img) => img.file.file === selectedImage
    );

    if (currentIndex === -1) return;

    const previousIndex =
      currentIndex > 0 ? currentIndex - 1 : imageAlbums.length - 1;

    const previousImage = imageAlbums[previousIndex];
    if (previousImage?.file) {
      setSelectedImage(previousImage.file.file);
    }
  };

  const handleNextImage = () => {
    if (!imageAlbums || !selectedImage) return;

    const currentIndex = imageAlbums.findIndex(
      (img) => img.file.file === selectedImage
    );

    if (currentIndex === -1) return;

    const nextIndex =
      currentIndex < imageAlbums.length - 1 ? currentIndex + 1 : 0;

    const nextImage = imageAlbums[nextIndex];
    if (nextImage?.file) {
      setSelectedImage(nextImage.file.file);
    }
  };

  const handleUploadClick = () => {
    if (onUploadClick) {
      onUploadClick();
    } else {
      router.push("/add-photo");
    }
  };

  const handleDeleteClick = (e: React.MouseEvent, album: MySubmissionList) => {
    e.stopPropagation(); // Prevent triggering image/video click
    setAlbumToDelete(album);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!albumToDelete) return;

    const submission = albumToDelete;
    setDeletingIds(prev => new Set(prev).add(submission.id));

    try {
      // Check if this is a video submission
      const isVideo = submission.type != null &&
        submission.type.toLowerCase() === 'video' &&
        (submission.video_url != null && submission.video_url.trim() !== "");

      // Use different endpoint for videos vs images
      const deletePath = isVideo
        ? `/videos/${submission.id}/delete/`
        : `/files/map-location-image-submission/${submission.id}/delete/`;

      const response = await ApiService.fetchWithAuth(deletePath, {
        method: "DELETE",
      });

      if (response.status === 200 || response.status === 204) {
        setDeletingIds(prev => {
          const newSet = new Set(prev);
          newSet.delete(submission.id);
          return newSet;
        });
        
        // Call onDelete callback if provided
        if (onDelete) {
          onDelete(submission.id);
        }
        
        showToast.success("Submission deleted successfully");
        setDeleteDialogOpen(false);
        setAlbumToDelete(null);
      } else {
        setDeletingIds(prev => {
          const newSet = new Set(prev);
          newSet.delete(submission.id);
          return newSet;
        });
        showToast.error("Failed to delete submission");
      }
    } catch (error) {
      setDeletingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(submission.id);
        return newSet;
      });
      const errorMessage = error instanceof Error ? error.message : "Error deleting submission";
      showToast.error(errorMessage);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setAlbumToDelete(null);
  };

  if (albums.length === 0 && showUploadButton) {
    return (
      <div className="mt-25 flex items-center justify-center h-full ">
        <div className="w-full max-w-md">
          <div
            onClick={handleUploadClick}
            className="bg-[var(--kCardsColor)] rounded-xl p-8 lg:p-12 flex flex-col items-center justify-center cursor-pointer hover:bg-[#242424]/50 transition-colors border border-white/10"
          >
            <div className="rounded-full p-2 lg:p-3 border-2 border-[var(--kBodyTextColor)] mb-3">
              <Plus className="h-6 w-6 lg:h-8 lg:w-8 text-[var(--kBodyTextColor)]" />
            </div>
            <p className="text-[var(--kBodyTextColor)] text-sm lg:text-base text-center font-medium mb-2">
              Upload Media
            </p>
            <p className="text-[10px] lg:text-[11px] text-gray-400 text-center">
              Supported formats: JPG, PNG, WebP, MP4, MOV
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className={`${albums.length === 0 ? "block" : "columns-2 sm:columns-3 md:columns-4 gap-4"}`}>
        {/* Upload Button */}
        {showUploadButton && (
          <div
            onClick={handleUploadClick}
            className={`mb-4 break-inside-avoid bg-[var(--kCardsColor)] rounded-2xl p-2 lg:p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-[#242424]/50 transition-colors shadow-lg ${
              albums.length === 0 ? "w-full py-16 lg:py-20" : "aspect-square"
            }`}
          >
            <div className="rounded-full p-1 lg:p-2 border-2 border-[var(--kBodyTextColor)] mb-1">
              <Plus className="h-4 w-4 lg:h-5 lg:w-5 text-[var(--kBodyTextColor)]" />
            </div>
            <div className="text-center">
              <p className="text-[10px] lg:text-[12px] font-medium text-gray-400 mt-1 text-center">
                Add to Map
              </p>
            </div>
          </div>
        )}

        {/* Images */}
        {imageAlbums.map((album) => {
          const isDeleting = deletingIds.has(album.id);
          const locationName = album.location_name || "";
          
          return (
            <div
              key={album.id}
              className="mb-4 break-inside-avoid bg-gray-900 rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow"
              style={{
                boxShadow: "0 4px 8px rgba(0, 0, 0, 0.3)",
              }}
            >
              <div className="flex flex-col">
                {/* Image Container */}
                <div
                  onClick={() => handleImageClick(album.file.file)}
                  className="relative w-full h-48 sm:h-56 md:h-64 bg-gray-800 cursor-pointer overflow-hidden"
                >
                  <Image
                    src={album.file.file}
                    alt={album.file.id.toString()}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw"
                  />
                  
                  {/* Status badge */}
                  {album.status && (
                    <div className="absolute top-2 left-2 z-10">
                      <div className="px-2 py-1 bg-black/60 backdrop-blur-sm rounded-lg border border-white/20">
                        <p className="text-[9px] font-semibold text-white uppercase tracking-wide">
                          {album.status || "Pending"}
                        </p>
                      </div>
                    </div>
                  )}
                  
                  {/* Delete button - circular, always visible */}
                  <button
                    onClick={(e) => handleDeleteClick(e, album)}
                    disabled={isDeleting}
                    className="absolute top-2 right-2 z-10 p-1.5 bg-black/60 hover:bg-black/80 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Delete submission"
                  >
                    {isDeleting ? (
                      <Loader2 className="w-4 h-4 text-white animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4 text-white" />
                    )}
                  </button>
                </div>
                
                {/* Location name below image */}
                {locationName && (
                  <div className="p-3">
                    <p className="text-sm font-semibold text-white line-clamp-2">
                      {locationName}
                    </p>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Videos */}
        {videoAlbums.map((album) => {
          const thumbnailUrl = album.thumbnail_url || album.thumbnail || "";
          const isVideo = album.type?.toLowerCase() === "video" && album.video_url;
          const isDeleting = deletingIds.has(album.id);
          const locationName = album.location_name || "";

          if (!isVideo) return null;

          return (
            <div
              key={album.id}
              className="mb-4 break-inside-avoid bg-gray-900 rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow"
              style={{
                boxShadow: "0 4px 8px rgba(0, 0, 0, 0.3)",
              }}
            >
              <div className="flex flex-col">
                {/* Video Container */}
                <div
                  onClick={() => handleVideoClick(album)}
                  className="relative w-full h-48 sm:h-56 md:h-64 bg-gray-800 cursor-pointer overflow-hidden"
                >
                  {thumbnailUrl ? (
                    <Image
                      src={thumbnailUrl}
                      alt="Video thumbnail"
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw"
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                      <VideoIcon className="w-12 h-12 text-gray-600" />
                    </div>
                  )}

                  {/* Dark overlay */}
                  <div className="absolute inset-0 bg-black/20" />

                  {/* Play button overlay - centered */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 bg-black/50 rounded-full flex items-center justify-center backdrop-blur-sm">
                      <Play className="w-6 h-6 sm:w-7 sm:h-7 text-white ml-1" />
                    </div>
                  </div>

                  {/* Delete button - circular, always visible */}
                  <button
                    onClick={(e) => handleDeleteClick(e, album)}
                    disabled={isDeleting}
                    className="absolute top-2 right-2 z-10 p-1.5 bg-black/60 hover:bg-black/80 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Delete submission"
                  >
                    {isDeleting ? (
                      <Loader2 className="w-4 h-4 text-white animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4 text-white" />
                    )}
                  </button>
                </div>
                
                {/* Location name below video */}
                {locationName && (
                  <div className="p-3">
                    <p className="text-sm font-semibold text-white line-clamp-2">
                      {locationName}
                    </p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Image Viewer */}
      {selectedImage && (
        <ImageViewer
          images={
            imageAlbums.map(
              (image) =>
                ({
                  id: image.id,
                  file: {
                    id: image.id,
                    file: image.file.file,
                  },
                } as CategoryImagesModel)
            ) ?? []
          }
          selectedImage={selectedImage}
          onClose={handleCloseViewer}
          onPrevious={handlePreviousImage}
          onNext={handleNextImage}
          onThumbnailClick={setSelectedImage}
        />
      )}

      {/* Video Player */}
      {selectedVideo && selectedVideo.video_url && (
       
        <VideoPlayer
          videoUrl={selectedVideo.video_url}
          title={selectedVideo.location_name || "Video"}
          onClose={handleCloseVideoPlayer}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="bg-[var(--kCardsColor)] border border-white/10">
          <DialogHeader>
            <DialogTitle className="text-white">Delete Submission</DialogTitle>
            <DialogDescription className="text-white/70">
              Are you sure you want to delete this submission? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3 mt-4">
            <Button
              onClick={handleDeleteCancel}
              variant="outline"
              className="bg-transparent border-white/20 text-white/70 hover:bg-white/10"
            >
              Cancel
            </Button>
            <Button
              onClick={handleDeleteConfirm}
              disabled={deletingIds.has(albumToDelete?.id || 0)}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {deletingIds.has(albumToDelete?.id || 0) ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

