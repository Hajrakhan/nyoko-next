import { useEffect, useRef } from 'react';

export const usePullToRefresh = (onRefresh: () => void, threshold = 100) => {
  const startY = useRef(0);
  const isRefreshing = useRef(false);

  useEffect(() => {
    const handleTouchStart = (e: TouchEvent) => {
      startY.current = e.touches[0].clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (isRefreshing.current) return;
      
      const currentY = e.touches[0].clientY;
      const diff = currentY - startY.current;

      // Only trigger if we're at the top of the page and pulling down
      if (diff > threshold && window.scrollY === 0) {
        isRefreshing.current = true;
        onRefresh();
        
        // Reset after a delay
        setTimeout(() => {
          isRefreshing.current = false;
        }, 1000);
      }
    };

    document.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('touchmove', handleTouchMove, { passive: true });

    return () => {
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchmove', handleTouchMove);
    };
  }, [onRefresh, threshold]);
};
