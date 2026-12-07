"use client";

import { CategoryImagesModel } from "@/lib/models/category_images";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";

interface ImageViewerProps {
  images: CategoryImagesModel[];
  selectedImage: string;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onThumbnailClick: (imageUrl: string) => void;
}

export function ImageViewer({
  images,
  selectedImage,
  onClose,
  onPrevious,
  onNext,
  onThumbnailClick,
}: ImageViewerProps) {
  // Get current image index
  const currentIndex = images.findIndex(img => img.file!.file === selectedImage) + 1;
  const totalImages = images.length;

  return (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col">
      {/* Top bar */}
      <div className="relative flex items-center px-6 py-3 bg-black/90">
        {/* Current index centered */}
        <div className="absolute left-1/2 -translate-x-1/2 text-white  text-sm"
        style={{fontWeight:"bold"}}
        >
          {currentIndex} / {totalImages}
        </div>

        {/* Close button aligned to the right */}
        <div className="ml-auto">
          <button
            onClick={onClose}
            className="z-[101] w-7 h-7 flex items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70 transition-all duration-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main image */}
      <div className="flex-1 relative flex items-center justify-center">
        {/* Left arrow */}
        <button
          onClick={onPrevious}
          className="absolute left-4 p-4 text-white/60 hover:text-white transition-colors z-10 hover:bg-black/30 rounded-full"
          aria-label="Previous image"
        >
          <ChevronLeft className="w-8 h-8" />
        </button>

        <div className="relative w-full h-full">
          <Image
            src={selectedImage}
            alt="Selected portfolio image"
            fill
            className="object-contain"
            quality={100}
            priority
          />
        </div>

        {/* Right arrow */}
        <button
          onClick={onNext}
          className="absolute right-4 p-4 text-white/60 hover:text-white transition-colors z-10 hover:bg-black/30 rounded-full"
          aria-label="Next image"
        >
          <ChevronRight className="w-8 h-8" />
        </button>
      </div>

      {/* Thumbnails */}
      <div className="bg-black/90 p-4">
        <div className="flex gap-2 overflow-x-auto scrollbar-hide">
          {images.map((image, index) => (
            <button
              key={image.id}
              onClick={() => onThumbnailClick(image.file!.file!)}
              className={`relative flex-shrink-0 w-26 h-18  rounded-sm overflow-hidden transition-opacity duration-200 ${
                selectedImage === image.file!.file 
                  ? " border-3 border-white" 
                  : "opacity-40 hover:opacity-100"
              }`}
            >
              <Image
                src={image.file!.file!}
                alt={`Thumbnail ${index + 1}`}
                fill
                className="object-cover"
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

      
