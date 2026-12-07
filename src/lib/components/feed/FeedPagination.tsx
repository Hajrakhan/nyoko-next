'use client';

import React, { useState, useEffect } from 'react';

interface FeedPaginationProps {
  currentPage: number;
  hasNext: boolean;
  totalCount: number;
  onPageChange: (page: number) => void;
  onLoadMore: () => void;
  loading?: boolean;
}

const FeedPagination: React.FC<FeedPaginationProps> = ({
  currentPage,
  hasNext,
  totalCount,
  onPageChange,
  onLoadMore,
  loading = false,
}) => {
  const [isMobile, setIsMobile] = useState(false);
  const itemsPerPage = 20;
  const totalPages = Math.ceil(totalCount / itemsPerPage);

  // Handle mobile detection on client side
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleLoadMore = () => {
    if (!loading && hasNext) {
      onLoadMore();
    }
  };

  // Generate page numbers to display
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    
    if (totalPages <= maxVisiblePages) {
      // Show all pages if total is small
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Show smart pagination
      if (currentPage <= 3) {
        // Near start: show 1, 2, 3, 4, 5, ..., last
        for (let i = 1; i <= 5; i++) {
          pages.push(i);
        }
        if (totalPages > 5) {
          pages.push('...');
          pages.push(totalPages);
        }
      } else if (currentPage >= totalPages - 2) {
        // Near end: show 1, ..., last-4, last-3, last-2, last-1, last
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 4; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        // Middle: show 1, ..., current-1, current, current+1, ..., last
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      }
    }
    
    return pages;
  };

  // Mobile view - Load More button
  if (isMobile) {
    return (
      <div className="feed-pagination-mobile">
        <div className="max-w-4xl mx-auto px-4 py-6">
          {hasNext && (
            <button
              onClick={handleLoadMore}
              disabled={loading}
              className="w-full py-3 px-4 bg-[var(--kBlueColor)] text-white rounded-lg hover:bg-[var(--kBlueColor)]/80 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Loading...
                </div>
              ) : (
                'Load More Photos'
              )}
            </button>
          )}
          
          {!hasNext && totalCount > 0 && (
            <div className="text-center py-6">
              <p className="text-sm text-[var(--kBodyTextColor)]">{"You've reached the end of the feed"}</p>
              <p className="text-xs text-[var(--kBodyTextColor)]/70 mt-1">
                Showing {totalCount} photos
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Desktop view - Traditional pagination
  return (
    <div className="feed-pagination-desktop">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="text-sm text-[var(--kBodyTextColor)]">
            Showing {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, totalCount)} of {totalCount} photos
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage <= 1 || loading}
              className="px-4 py-2 text-sm font-medium text-[var(--kBodyTextColor)] bg-[var(--kCardsColor)] border border-[var(--kCardsColor)]/20 rounded-lg hover:bg-[var(--kCardsColor)]/80 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>
            
            {/* Page Numbers */}
            <div className="flex items-center space-x-1">
              {getPageNumbers().map((page, index) => (
                <React.Fragment key={index}>
                  {page === '...' ? (
                    <span className="px-3 py-2 text-sm text-[var(--kBodyTextColor)]/50">...</span>
                  ) : (
                    <button
                      onClick={() => onPageChange(page as number)}
                      disabled={loading}
                      className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                        page === currentPage
                          ? 'bg-[var(--kBlueColor)] text-white'
                          : 'text-[var(--kBodyTextColor)] bg-[var(--kCardsColor)] border border-[var(--kCardsColor)]/20 hover:bg-[var(--kCardsColor)]/80'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      {page}
                    </button>
                  )}
                </React.Fragment>
              ))}
            </div>
            
            <button
              onClick={() => onPageChange(currentPage + 1)}
              disabled={!hasNext || loading}
              className="px-4 py-2 text-sm font-medium text-[var(--kBodyTextColor)] bg-[var(--kCardsColor)] border border-[var(--kCardsColor)]/20 rounded-lg hover:bg-[var(--kCardsColor)]/80 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        </div>
        
        {/* Alternative: Load More Button for Desktop */}
        {/* <div className="mt-6 text-center">
          {hasNext && (
            <button
              onClick={handleLoadMore}
              disabled={loading}
              className="px-8 py-3 bg-[var(--kCardsColor)] text-[var(--kBodyTextColor)] rounded-lg hover:bg-[var(--kCardsColor)]/80 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium border border-[var(--kCardsColor)]/20"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[var(--kBodyTextColor)] mr-2"></div>
                  Loading...
                </div>
              ) : (
                'Load More Photos'
              )}
            </button>
          )}
        </div> */}
      </div>
    </div>
  );
};

export default FeedPagination;
