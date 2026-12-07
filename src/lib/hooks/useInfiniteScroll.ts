import { useEffect, useCallback, useRef } from 'react';

export const useInfiniteScroll = (onLoadMore: () => void, threshold = 1000) => {
  const isLoadingRef = useRef(false);
  const lastScrollTopRef = useRef(0);

  const handleScroll = useCallback(() => {
    // Prevent triggering if already loading
    if (isLoadingRef.current) {
      return;
    }

    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const windowHeight = window.innerHeight;
    const documentHeight = document.documentElement.offsetHeight;
    
    // Only trigger when scrolling down
    if (scrollTop <= lastScrollTopRef.current) {
      lastScrollTopRef.current = scrollTop;
      return;
    }
    
    lastScrollTopRef.current = scrollTop;
    
    // Check if we're near the bottom
    if (windowHeight + scrollTop >= documentHeight - threshold) {
      isLoadingRef.current = true;
      onLoadMore();
      
      // Reset loading flag after a short delay to allow for the next load
      setTimeout(() => {
        isLoadingRef.current = false;
      }, 1000);
    }
  }, [onLoadMore, threshold]);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);
};
