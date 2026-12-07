'use client';

import React, { useState } from 'react';
import { FeedItem as FeedItemType, FeedService } from '../../services/feed-service';
import Image from 'next/image';
import { Avatar, AvatarFallback, AvatarImage } from '../common-components/avatar';
import { MapPin, MapPinPlus, User, Heart, Play, Video as VideoIcon } from 'lucide-react';
import { Update } from '@mui/icons-material';
import { useAuth } from '@/lib/services/auth-hook';
import { useRouter } from 'next/navigation';
import { VideoPlayer } from '../album-grid/video-player';

interface FeedItemProps {
  item: FeedItemType;
}

// Video Feed Item Component
const VideoFeedItem: React.FC<{ item: FeedItemType; onVideoClick: (item: FeedItemType) => void }> = ({ item, onVideoClick }) => {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [isBookmarked, setIsBookmarked] = useState(false);

  if (!item.video) return null;

  const thumbnailUrl = item.video.thumbnail_url || item.video.thumbnail || "";

  const handleBookmark = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      setIsBookmarked(!isBookmarked);
      const status = await FeedService.bookmarkFeedItem(item.id.toString(), item.type);
      console.log('Bookmark status:', status);
    } catch (error) {
      setIsBookmarked(isBookmarked);
      console.error('Failed to bookmark item:', error);
    }
  };

  const handleVideoClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onVideoClick(item);
  };

  return (
    <div className="" onClick={() => router.push(`/location/${item.location!.slug}`)}>
      <div className="rounded-t-xl overflow-hidden relative group cursor-pointer">
        <div className="relative aspect-video bg-gray-900">
          {thumbnailUrl ? (
            <Image
              src={thumbnailUrl}
              alt={item.video?.title || item.title}
              width={800}
              height={450}
              className="w-full h-full object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="w-full h-full bg-gray-800 flex items-center justify-center">
              <VideoIcon className="w-12 h-12 text-gray-600" />
            </div>
          )}

          {/* Dark overlay */}
          <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors" />

          {/* Play button overlay */}
          <div 
            className="absolute inset-0 flex items-center justify-center"
            onClick={handleVideoClick}
          >
            <div className="w-12 h-12 lg:w-16 lg:h-16 bg-black/50 rounded-full flex items-center justify-center backdrop-blur-sm hover:bg-black/70 transition-colors cursor-pointer">
              <Play className="w-6 h-6 lg:w-8 lg:h-8 text-white ml-1" />
            </div>
          </div>

          {/* Video badge */}
          <div className="absolute top-2 left-2">
            <div className="px-2 py-1 bg-black/60 backdrop-blur-sm rounded-lg border border-white/20 flex items-center gap-1">
              <VideoIcon className="w-3 h-3 text-white" />
              <p className="text-[9px] font-semibold text-white uppercase tracking-wide">
                VIDEO
              </p>
            </div>
          </div>

          {/* Bookmark Heart Icon */}
          {isAuthenticated && (
            <button
              onClick={handleBookmark}
              className="absolute top-2 right-2 p-2 rounded-full bg-black/30 backdrop-blur-sm hover:bg-black/50 transition-all duration-200 z-10"
            >
              <Heart 
                className={`w-5 h-5 transition-colors duration-200 ${
                  isBookmarked 
                    ? 'text-red-500 fill-red-500' 
                    : 'text-white hover:text-red-300'
                }`}
              />
            </button>
          )}
        </div>
      </div>

      <div className="feed-item__header p-4 pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex flex-1 min-w-0 flex-row items-center gap-2">
              <Avatar className="w-4 h-4 ring-2 ring-white/10 shadow-2xl transition-transform duration-300 group-hover:scale-105">
                <AvatarImage
                  src={item.user?.profile_photo || ''}
                  className="object-cover"
                />
                <AvatarFallback className="bg-[var(--kCardsColor)] flex items-center justify-center">
                  <User className="w-4 h-4 text-[var(--kHeadingsAndLogosColor)] opacity-50" />
                </AvatarFallback>
              </Avatar>
              {item.user && (
                <h3 className="text-sm font-semibold text-white truncate capitalize">{item.user?.first_name} {item.user?.last_name}</h3>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className='flex min-w-0 flex-row items-center gap-1 px-4 pb-4'>
        <Update fontSize='inherit' className='text-[8px] text-[var(--kBodyTextColor)]'/>
        <p className="text-xs text-gray-500 ">{item.video?.title || item.title}</p>
      </div>
    </div>
  );
};

const FeedItemComponent: React.FC<FeedItemProps> = ({ item }) => {
  const [selectedVideo, setSelectedVideo] = useState<FeedItemType | null>(null);

  const handleVideoClick = (feedItem: FeedItemType) => {
    if (!feedItem.video?.video_url || feedItem.video.video_url.trim() === "") {
      return;
    }
    setSelectedVideo(feedItem);
  };

  const handleCloseVideoPlayer = () => {
    setSelectedVideo(null);
  };

  const renderContent = () => {
    switch (item.type) {
      case 'new_image':
        
      case 'featured_image':
        return <ImageFeedItem item={item} />;
      case 'approved_submission':
        return <SubmissionFeedItem item={item} />;
      case 'new_location':
        return <LocationFeedItem item={item} />;
      case 'new_video':
        return <VideoFeedItem item={item} onVideoClick={handleVideoClick} />;
      default:
        return <DefaultFeedItem item={item} />;
    }
  };


  return (
    <>
    <div className="feed-item  rounded-xl bg-[var(--kCardsColor)] shadow-sm overflow-hidden transition-all duration-200 hover:shadow-lg hover:-translate-y-1 border border-[var(--kCardsColor)]/20">
      <div className="feed-item__content">
        {renderContent()}
      </div>
    </div>
      
      {/* Video Player */}
      {selectedVideo && selectedVideo.video?.video_url && (
        <VideoPlayer
          videoUrl={selectedVideo.video.video_url}
          title={selectedVideo.video.location_name || selectedVideo.video.title || "Video"}
          onClose={handleCloseVideoPlayer}
        />
      )}
    </>
  );}
  function AppImage({
    src,
    alt,
    className = "",
    item,
  }: { src: string; alt: string; className?: string; item: FeedItemType }) {
    const [isBookmarked, setIsBookmarked] = useState(false);
    const { isAuthenticated } = useAuth();

    const handleBookmark = async () => {
      try {
        setIsBookmarked(!isBookmarked);
        const status = await FeedService.bookmarkFeedItem(item.id.toString(), item.type);
        // Handle success or error based on status if needed
        console.log('Bookmark status:', status);
      } catch (error) {
        // Revert the optimistic update on error
        setIsBookmarked(isBookmarked);
        console.error('Failed to bookmark item:', error);
      }
    };

    return (
      <div className={`rounded-t-xl overflow-hidden flex justify-center relative ${className}`}>
        <Image
          src={src}
          alt={alt}
          width={800}
          height={600}
          className="w-full h-auto object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
        
        {/* Bookmark Heart Icon */}
        {isAuthenticated && (
        <button
          onClick={handleBookmark}
          className="absolute top-2 right-2 p-2 rounded-full bg-black/30 backdrop-blur-sm hover:bg-black/50 transition-all duration-200"
        >
          <Heart 
            className={`w-5 h-5 transition-colors duration-200 ${
              isBookmarked 
                ? 'text-red-500 fill-red-500' 
                : 'text-white hover:text-red-300'
            }`}
          />
        </button>)}
      </div>
    );
  }
  


// Image Feed Item Component
const ImageFeedItem: React.FC<{ item: FeedItemType }> = ({ item }) => {
  const router = useRouter();

  if (!item.image) return null;
  
  return (
    <div className="" onClick={()=>router.push(`/location/${item.location!.slug}`)}>
     
      {item.image && (
       <AppImage src={item.image.file} alt={item.title} item={item} />
        )}
      
      <div className="feed-item__header p-4 pb-2" >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex flex-1 min-w-0 flex-row items-center gap-2">
              {/* <h3 className="text-sm font-semibold text-white truncate">{item.location.name}</h3> */}
              <Avatar className="w-4 h-4 ring-2 ring-white/10 shadow-2xl transition-transform duration-300 group-hover:scale-105">
                <AvatarImage
                  src={item.user?.profile_photo || ''}
                  className="object-cover"
                />
                <AvatarFallback className="bg-[var(--kCardsColor)] flex items-center justify-center">
                  <User className="w-4 h-4 text-[var(--kHeadingsAndLogosColor)] opacity-50" />
                </AvatarFallback>
              </Avatar>
              {item.user && (
                <h3 className="text-sm font-semibold text-white truncate capitalize">{item.user?.first_name} {item.user?.last_name}</h3>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className='flex min-w-0 flex-row items-center gap-1 px-4 pb-4'>
      <Update fontSize='inherit' className='text-[8px] text-[var(--kBodyTextColor)]'/>
      <p className="text-xs text-gray-500 ">{item.title}</p>
    </div>
    </div>
  );
};

// Submission Feed Item Component
const SubmissionFeedItem: React.FC<{ item: FeedItemType }> = ({ item }) => {
  const router = useRouter();
  return (
    <div className=" " onClick={()=>router.push(`/location/${item.location!.slug}`)}>
        {item.image && (
        <AppImage src={item.image.file} alt={item.title} item={item} />
        )}
         <div className="feed-item__header p-4 pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex flex-1 min-w-0 flex-row items-center gap-2">
              {/* <h3 className="text-sm font-semibold text-white truncate">{item.location.name}</h3> */}
              <Avatar className="w-4 h-4 ring-2 ring-white/10 shadow-2xl transition-transform duration-300 group-hover:scale-105">
                <AvatarImage
                  src={item.user?.profile_photo || ''}
                  className="object-cover"
                />
                <AvatarFallback className="bg-[var(--kCardsColor)] flex items-center justify-center">
                  <User className="w-4 h-4 text-[var(--kHeadingsAndLogosColor)] opacity-50" />
                </AvatarFallback>
              </Avatar>
              {item.user && (
                <h3 className="text-sm font-semibold text-white truncate capitalize">{item.user?.first_name} {item.user?.last_name}</h3>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className='flex min-w-0 flex-row items-center gap-1 px-4 pb-4'>
     <MapPin className='w-3 h-3 text-[var(--kBodyTextColor)]'/>
      <p className="text-xs text-gray-500 ">{item.location?.name}</p>
    </div>
    </div>
  );
};

// Location Feed Item Component
const LocationFeedItem: React.FC<{ item: FeedItemType }> = ({ item }) => {
  const router = useRouter();
  if (!item.location) return null;

  return (
    <div className=" " onClick={()=>router.push(`/location/${item.location!.slug}`)}>
        {item.image && (
          <AppImage src={item.image.file} alt={item.title} item={item} />
        )}
        <div className="feed-item__header p-4 pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            
              {item.location && (
                <h3 className="text-sm font-semibold text-white truncate capitalize">{item.location?.name} </h3>
              )}
          </div>
        </div>
      </div>
      <div className='flex min-w-0 flex-row items-center gap-1 px-4 pb-4'>
     <MapPinPlus className='w-3 h-3 text-[var(--kBodyTextColor)]'/>
      <p className="text-xs text-gray-500 ">New Location Added</p>
    </div>
    </div>
  );
};


// Default Feed Item Component
const DefaultFeedItem: React.FC<{ item: FeedItemType }> = ({ item }) => {
  return (
    <div className="p-4">
      <p className="text-sm text-gray-600">{item.description}</p>
    </div>
  );
};

export default FeedItemComponent;
