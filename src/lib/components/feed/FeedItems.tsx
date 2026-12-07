'use client';

import React from 'react';
import { FeedItem as FeedItemType } from '../../services/feed-service';
import Image from 'next/image';
import { Play, Heart, MessageCircle, VideoIcon } from 'lucide-react';

interface FeedItemsProps {
  items: FeedItemType[];
  loading?: boolean;
  onRefresh?: () => void;
  onItemClick?: (item: FeedItemType) => void;
}

// Instagram-style Grid Item Component
interface InstagramGridItemProps {
  item: FeedItemType;
  onClick: () => void;
}

const InstagramGridItem: React.FC<InstagramGridItemProps> = ({ item, onClick }) => {
  if (!item.image) return null;

  return (
    <div 
      className="relative aspect-square cursor-pointer group overflow-hidden bg-gray-900 rounded-sm"
      onClick={onClick}
    >
      <Image
        src={item.image.file}
        alt={item.title}
        fill
        className="object-cover transition-all duration-300 group-hover:scale-105 group-hover:brightness-75"
        sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, (max-width: 1280px) 20vw, 16vw"
      />
      
      {/* Hover Overlay with Instagram-style icons */}
      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
        <div className="flex items-center space-x-8 text-white">
          <div className="flex items-center space-x-2">
            <Heart className="w-7 h-7 fill-white drop-shadow-lg" />
            <span className="font-bold text-lg drop-shadow-lg">0</span>
          </div>
          <div className="flex items-center space-x-2">
            <MessageCircle className="w-7 h-7 fill-white drop-shadow-lg" />
            <span className="font-bold text-lg drop-shadow-lg">0</span>
          </div>
        </div>
      </div>

      {/* Type Indicators */}
      <div className="absolute top-2 right-2 flex flex-col space-y-1">
        {item.type === 'featured_image' && (
          <div className="w-7 h-7 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
            <span className="text-xs font-bold text-white">★</span>
          </div>
        )}
        
        {item.metadata?.file_type === 'video' && (
          <div className="w-7 h-7 bg-black/70 rounded-full flex items-center justify-center shadow-lg">
            <Play className="w-4 h-4 text-white fill-white ml-0.5" />
          </div>
        )}
      </div>

      {/* Location indicator */}
      {item.location && (
        <div className="absolute bottom-2 left-2 bg-black/70 backdrop-blur-sm rounded-full px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <span className="text-white text-xs font-medium truncate max-w-[100px] block">
            {item.location.name}
          </span>
        </div>
      )}
    </div>
  );
};

const FeedItems: React.FC<FeedItemsProps> = ({ 
  items, 
  loading = false, 
  onRefresh,
  onItemClick
}) => {
  // Empty state
  if ((items?.length === 0 && !loading) || !items) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="w-20 h-20 mx-auto mb-6 bg-[var(--kCardsColor)] rounded-full flex items-center justify-center">
            <svg className="w-10 h-10 text-[var(--kBodyTextColor)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-[var(--kHeadingsAndLogosColor)] mb-3">
            No photos yet
          </h3>
          <p className="text-[var(--kBodyTextColor)] mb-6 leading-relaxed">
            Be the first to share amazing photos! Check back later for new content from our community.
          </p>
          {onRefresh && (
            <button
              onClick={onRefresh}
              className="px-4 py-2 bg-[var(--kBlueColor)] text-white rounded-3xl hover:bg-[var(--kBlueColor)]/80 transition-colors font-medium"
            >
              Refresh Feed
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="feed-items w-full">
      {/* Instagram-like Explore Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-1 max-w-7xl mx-auto">
        {items?.map((item)=> {
           return (
         item.type === 'new_video' ? ( 
          <div
          key={item.id}
          onClick={() => onItemClick?.(item)}
          className="mb-2 break-inside-avoid rounded-lg overflow-hidden relative group cursor-pointer"
        >
          <div className="relative aspect-square bg-gray-900">
            {item.video.thumbnail_url ? (
              <Image
                src={item.video.thumbnail_url}
                alt="Video thumbnail"
                width={600}
                height={400}
                className="w-full h-full object-cover rounded-lg"
              />
            ) : (
              <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                <VideoIcon className="w-12 h-12 text-gray-600" />
              </div>
            )}

            {/* Dark overlay */}
            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors rounded-lg" />

            {/* Play button overlay */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-12 h-12 lg:w-16 lg:h-16 bg-black/50 rounded-full flex items-center justify-center backdrop-blur-sm">
                <Play className="w-4 h-4 lg:w-6 lg:h-6 text-white ml-1" />
              </div>
            </div>

          </div>
        </div>
          )
          :
          ( <InstagramGridItem 
            key={item.id} 
            item={item} 
            onClick={() => onItemClick?.(item)}
          />)
           )})}
        
      </div>

      {/* Loading More Indicator */}
      {loading && items.length > 0 && (
        <div className="mt-8 flex items-center justify-center py-6">
          <div className="flex items-center space-x-3">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[var(--kBlueColor)]"></div>
            <span className="text-[var(--kBodyTextColor)]">Loading more photos...</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default FeedItems;
