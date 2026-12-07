'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { FeedItem, FeedResponse, FeedService } from '../../services/feed-service';
import FeedPagination from './FeedPagination';
import { useInfiniteScroll } from '../../hooks/useInfiniteScroll';
import { usePullToRefresh } from '../../hooks/usePullToRefresh';
import FeedItems from './FeedItems';
import { useAuth } from '@/lib/services/auth-hook';
import { AuthTokenService } from '@/lib/services/auth_service';
import { ArrowLeft } from 'lucide-react';
import FeedItemComponent from './FeedItem';

const FEED_PAGE_SIZE = 20;

interface FeedContainerProps {
  /** Overrides the grid view's outer wrapper class (defaults to a full-page look for the standalone /feed route). */
  gridWrapperClassName?: string;
}

const FeedContainer: React.FC<FeedContainerProps> = ({ gridWrapperClassName }) => {
  const [feedItems, setFeedItems] = useState<FeedItem[]>([]);
  const {isAuthenticated, token,}=useAuth();
  const [loading, setLoading] = useState(true); // Start with loading true
  const [viewMode, setViewMode] = useState<'grid' | 'feed'>('grid');
  const [selectedItemIndex, setSelectedItemIndex] = useState<number>(0);
  const feedScrollRef = useRef<HTMLDivElement>(null);
  
  
  // Debug logging
  useEffect(() => {
    const debugAuthState = () => {
      if (typeof window !== 'undefined') {
        const nyokoData = localStorage.getItem('nyoko');
        const parsedData = nyokoData ? JSON.parse(nyokoData) : null;
        
        console.log('FeedContainer - Debug Auth State:', {
          isAuthenticated,
          hasToken: !!token,
          tokenLength: token?.length || 0,
          localStorageRaw: nyokoData,
          localStorageParsed: parsedData,
          directTokenCall: AuthTokenService.getToken()
        });
      }
    };
    
    debugAuthState();
  }, [isAuthenticated, token]);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    current_page: 1,
    has_next: false,
    total_count: 0,
  });
  const [nextEndpoint, setNextEndpoint] = useState<string | null>(null);

  interface FetchFeedOptions {
    page?: number;
    append?: boolean;
    nextUrl?: string | null;
  }

  const fetchFeed = useCallback(async (options: FetchFeedOptions = { page: 1, append: false }) => {
    setLoading(true);
    setError(null);

    try {
      const { page = 1, append = false, nextUrl = null } = options;
      let response: FeedResponse;
      console.log("isAuthenticated", isAuthenticated);
      console.log("next url", nextUrl);
      if (nextUrl) {
        const [, rest] = nextUrl.split("/api/v1");
        response = await FeedService.getFeedByUrl(rest, !!isAuthenticated);
      } else
       if (isAuthenticated) {
        response = await FeedService.getFeedWithAuth({ page, page_size: FEED_PAGE_SIZE });
      } else {
        response = await FeedService.getFeed({ page, page_size: FEED_PAGE_SIZE });
      }
      if (append) {
        setFeedItems(prev => [...prev, ...response.results]);
      } else {
        setFeedItems(response.results);
      }

      setPagination(prev => ({
        current_page: nextUrl ? prev.current_page + 1 : page,
        has_next: !!response.next,
        total_count: response.count,
      }));
      console.log("pagination", pagination);
      console.log("response.next", response.next);
      setNextEndpoint(response.next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch feed');
      console.error('Feed fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const handlePageChange = useCallback((page: number) => {
    fetchFeed({ page, append: false });
  }, [fetchFeed]);

  const handleLoadMore = useCallback(() => {
    if (!loading && pagination.has_next) {
      if (nextEndpoint) {
        fetchFeed({ append: true, nextUrl: nextEndpoint });
      } else {
        const nextPage = pagination.current_page + 1;
        fetchFeed({ page: nextPage, append: true });
      }
    }
  }, [loading, pagination, fetchFeed, nextEndpoint]);

  const handleRefresh = useCallback(() => {
    fetchFeed({ page: 1, append: false });
  }, [fetchFeed]);

  const handleItemClick = useCallback((item: FeedItem) => {
    const itemIndex = feedItems.findIndex(feedItem => feedItem.id === item.id);
    setSelectedItemIndex(itemIndex >= 0 ? itemIndex : 0);
    setViewMode('feed');
  }, [feedItems]);

  const handleBackToGrid = useCallback(() => {
    setViewMode('grid');
  }, []);

  // Infinite scroll hook (only for grid view)
  useInfiniteScroll(viewMode === 'grid' ? handleLoadMore : () => {});

  // Pull to refresh hook (mobile)
  usePullToRefresh(handleRefresh);

  // Initial load
  useEffect(() => {
    fetchFeed({ page: 1, append: false });
  }, [fetchFeed]);

  // Initial loading state
  if (loading && feedItems.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          <span className="ml-4 text-lg text-gray-600">Loading feed...</span>
        </div>
      </div>
    );
  }

  // Grid View
  if (viewMode === 'grid') {
    return (
      <div className={gridWrapperClassName ?? "min-h-screen bg-[var(--kBackgroundColor)]"}>
        <div className="container mx-auto px-2 sm:px-4 lg:px-6 py-4">
          
          {error && (
            <div className="feed-error mb-6 max-w-2xl mx-auto">
              <p className="text-red-500 text-center py-4">{error}</p>
              <button 
                onClick={() => fetchFeed({ page: 1, append: false })}
                className="mx-auto block px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Retry
              </button>
            </div>
          )}
          
          <FeedItems 
            items={feedItems} 
            loading={loading}
            onRefresh={handleRefresh}
            onItemClick={handleItemClick}
          />
          
          <div className="mt-8 max-w-7xl mx-auto">
            <FeedPagination 
              currentPage={pagination.current_page}
              hasNext={pagination.has_next}
              totalCount={pagination.total_count}
              onPageChange={handlePageChange}
              onLoadMore={handleLoadMore}
              loading={loading}
            />
          </div>
        </div>
      </div>
    );
  }

  // Feed View - always a full-screen overlay so it reads the same whether
  // FeedContainer is mounted as its own page or embedded further down another page.
  return (
    <div ref={feedScrollRef} className="fixed inset-0 z-50 overflow-y-auto bg-[var(--kBackgroundColor)]">
      {/* Sticky Header with Back Button */}
      <div className="sticky top-0 z-50 bg-[var(--kBackgroundColor)] border-b border-white/20 shadow-lg">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <button
            onClick={handleBackToGrid}
            className="flex items-center space-x-3 text-white hover:text-green-400 transition-all duration-200 group"
          >
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-green-500/20 transition-colors">
              <ArrowLeft className="w-4 h-4" />
            </div>
            <span className="font-semibold text-lg">Back to Grid</span>
          </button>
        </div>
      </div>

      {/* Scrollable Feed */}
      <div className="max-w-2xl mx-auto">
        <ScrollableFeed
          items={feedItems}
          startIndex={selectedItemIndex}
          loading={loading}
          onLoadMore={handleLoadMore}
          scrollContainerRef={feedScrollRef}
        />
      </div>
    </div>
  );
};

// Scrollable Feed Component
interface ScrollableFeedProps {
  items: FeedItem[];
  startIndex: number;
  loading: boolean;
  onLoadMore: () => void;
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
}

const ScrollableFeed: React.FC<ScrollableFeedProps> = ({
  items,
  startIndex,
  loading,
  onLoadMore,
  scrollContainerRef,
}) => {
  // Infinite scroll for loading more items - listens on the overlay's own
  // scroll container, since the overlay (not window) is what actually scrolls.
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const handleScroll = () => {
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 1000) {
        onLoadMore();
      }
    };

    el.addEventListener('scroll', handleScroll);
    return () => el.removeEventListener('scroll', handleScroll);
  }, [onLoadMore, scrollContainerRef]);

  // Start from selected item and show all items
  const orderedItems = [
    ...items.slice(startIndex),
    ...items.slice(0, startIndex)
  ];

  return (
    <div className="space-y-6 py-4">
      {orderedItems.map((item, index) => (
        <div key={`${item.id}-${index}`} className="px-4">
          <FeedItemComponent item={item} />
        </div>
      ))}
      
      {/* Loading More Indicator */}
      {loading && (
        <div className="flex items-center justify-center py-8">
          <div className="flex items-center space-x-3">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[var(--kBlueColor)]"></div>
            <span className="text-[var(--kBodyTextColor)]">Loading more photos...</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default FeedContainer;