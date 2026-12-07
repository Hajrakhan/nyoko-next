"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import {   Bookmark, MapPin, X } from "lucide-react";
import { LocationOn } from "@mui/icons-material";

interface MapHoverCard2Props {
  name: string;
  address: string;
  images: string[];
  photographerName?: string;
  isFavorited?: boolean;
  onFavorite?: () => void;
  onClose?: () => void;
}

export default function MapHoverCard2({
  name,
  address,
  images,
  photographerName = "",
  isFavorited = false,
  onFavorite,
  onClose,
}: MapHoverCard2Props) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isLiking, setIsLiking] = useState(false);
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
 
  const hasImages = images && images.length > 0;

  const handleFavoriteClick = async () => {
    if (isLiking) return;
    setIsLiking(true);
    onFavorite?.();
    setTimeout(() => setIsLiking(false), 300);
  };

  const handleImageChange = (direction: 'prev' | 'next') => {
    if (!hasImages || !images) return;
    if (direction === 'next') {
      setCurrentImageIndex((prev) => (prev + 1) % images.length);
    } else {
      setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
    }
  };

  const handleScroll = (e: React.WheelEvent) => {
    if (!hasImages || (images?.length ?? 0) <= 1) return;
    
    e.preventDefault();
    
    // Clear existing timeout
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }

    // Debounce scroll events
    scrollTimeoutRef.current = setTimeout(() => {
      if (e.deltaY > 0) {
        // Scroll down - next image
        setCurrentImageIndex((prev) => (prev + 1) % images.length);
      } else {
        // Scroll up - previous image
        setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
      }
    }, 100);
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);

  const imageCount = images?.length ?? 0;
  const hasMultipleImages = imageCount > 1;
  const activeImage = hasImages ? images![currentImageIndex] : null;

  return (
    <div 
    className="bg-white rounded-[18px] shadow-lg overflow-hidden mx-3 my-2 relative">
      {/* Image Slider */}
      <div 
        ref={imageContainerRef}
        className={`relative w-full cursor-pointer ${hasImages ? "h-[200px]" : "h-[200px] bg-[var(--kHeadingsAndLogosColor)] flex items-center justify-center"}`}
        onWheel={handleScroll}
      >
        {hasImages && activeImage ? (
          <Image
            src={activeImage}
            alt={name}
            fill
            className="object-cover rounded-t-[18px]"
            sizes="(max-width: 768px) 100vw, 400px"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-t-[18px] bg-gradient-to-br from-slate-800 to-slate-600 text-white">
           <LocationOn className="w-10 h-10 text-white" />
           
          </div>
        )}
        
        {/* Photo Credit Overlay */}
        <div className="absolute top-2 left-0 right-0 flex justify-center">
          <div className="bg-black/40 backdrop-blur-sm rounded px-2 ">
            <span className="text-white text-[11px] font-medium">
              © Photo by {photographerName}
            </span>
          </div>
        </div>

        {/* Gradient Overlay */}
        <div className="absolute bottom-0 left-0 right-0 h-[70px] bg-gradient-to-t from-black/70 to-transparent rounded-b-[18px]" />

        {/* Location Info Overlay */}
        <div className="absolute bottom-4 left-[18px] right-[18px]">
          <h3 className="text-white font-semibold text-lg leading-tight mb-1 ">
            {name}
          </h3>
          <div className="flex items-start gap-1">
            <MapPin className="text-white/70 mt-0.5 flex-shrink-0" size={15} />
            <p className="text-white/70 text-sm leading-tight drop-shadow-md line-clamp-2">
              {address}
            </p>
          </div>
        </div>

        {/* Page Indicators */}
        {hasMultipleImages && (
          <div className="absolute bottom-2 right-[18px] flex gap-1">
            {images.map((_, index) => (
              <div
                key={index}
                className={`w-[7px] h-[7px] rounded-full transition-all duration-300 ${
                  index === currentImageIndex
                    ? 'bg-white scale-125'
                    : 'bg-white/40'
                }`}
              />
            ))}
          </div>
        )}

        {/* Favorite Button */}
        <button
          onClick={handleFavoriteClick}
          disabled={isLiking}
          className="absolute top-2 left-2 bg-black/20 backdrop-blur-sm rounded-full p-2 transition-all duration-200 hover:bg-black/30 active:scale-95"
        >
          <Bookmark
            size={20}
            className={`transition-all duration-200 ${
              isFavorited
                ? 'text-red-500 fill-red-500'
                : 'text-white hover:text-red-300'
            }`}
          />
        </button>

        {/* Navigation Arrows - Only on Large Screens */}
        {hasMultipleImages && (
          <>
            <button
              onClick={() => handleImageChange('prev')}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/20 backdrop-blur-sm rounded-full p-1.5 transition-all duration-200 hover:bg-black/30 hidden lg:block"
            >
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={() => handleImageChange('next')}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/20 backdrop-blur-sm rounded-full p-1.5 transition-all duration-200 hover:bg-black/30 hidden lg:block"
            >
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </>
        )}

        {/* Close Button */}
        {onClose && (
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onClose();
            }}
            className="absolute top-2 right-2 bg-black/20 backdrop-blur-sm rounded-full p-1.5 transition-all duration-200 hover:bg-black/30 z-20"
          >
            <X size={18} className="text-white" />
          </button>
        )}
      </div>

        {/* Tap Areas for Image Navigation (Mobile) */}
        {hasMultipleImages && (
        <>
          <div
            className="absolute left-0 top-0 w-1/3 h-full z-10 md:hidden"
            onClick={(e) => {
              e.stopPropagation();
              handleImageChange('prev');
            }}
          />
          <div
            className="absolute right-0 top-0 w-1/3 h-full z-10 md:hidden"
            onClick={(e) => {
              e.stopPropagation();
              handleImageChange('next');
            }}
          />
        </>
      )}
    </div>
  );
}
