import { useRef, useEffect, TouchEvent } from 'react';

export type SwipeDirection = 'left' | 'right' | 'up' | 'down';

export interface SwipeCallbacks {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  onSwipe?: (direction: SwipeDirection) => void;
}

export interface SwipeOptions {
  threshold?: number; // Distance minimale en pixels
  preventDefaultTouchmoveEvent?: boolean;
  trackMouse?: boolean; // Suivre aussi les mouvements de souris
}

/**
 * Hook pour gérer les gestes de swipe
 */
export function useSwipe(
  callbacks: SwipeCallbacks,
  options: SwipeOptions = {}
) {
  const {
    threshold = 50,
    preventDefaultTouchmoveEvent = false,
    trackMouse = false,
  } = options;

  const touchStartX = useRef<number>(0);
  const touchStartY = useRef<number>(0);
  const touchEndX = useRef<number>(0);
  const touchEndY = useRef<number>(0);

  const minSwipeDistance = threshold;

  const handleTouchStart = (e: TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (preventDefaultTouchmoveEvent) {
      e.preventDefault();
    }
    touchEndX.current = e.touches[0].clientX;
    touchEndY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = () => {
    const distanceX = touchStartX.current - touchEndX.current;
    const distanceY = touchStartY.current - touchEndY.current;
    const absDistanceX = Math.abs(distanceX);
    const absDistanceY = Math.abs(distanceY);

    // Déterminer si c'est un swipe horizontal ou vertical
    const isHorizontalSwipe = absDistanceX > absDistanceY;

    if (isHorizontalSwipe && absDistanceX > minSwipeDistance) {
      // Swipe horizontal
      if (distanceX > 0) {
        // Swipe left
        callbacks.onSwipeLeft?.();
        callbacks.onSwipe?.('left');
      } else {
        // Swipe right
        callbacks.onSwipeRight?.();
        callbacks.onSwipe?.('right');
      }
    } else if (!isHorizontalSwipe && absDistanceY > minSwipeDistance) {
      // Swipe vertical
      if (distanceY > 0) {
        // Swipe up
        callbacks.onSwipeUp?.();
        callbacks.onSwipe?.('up');
      } else {
        // Swipe down
        callbacks.onSwipeDown?.();
        callbacks.onSwipe?.('down');
      }
    }

    // Reset
    touchStartX.current = 0;
    touchStartY.current = 0;
    touchEndX.current = 0;
    touchEndY.current = 0;
  };

  // Support souris si activé
  const handleMouseDown = (e: MouseEvent) => {
    if (!trackMouse) return;
    touchStartX.current = e.clientX;
    touchStartY.current = e.clientY;
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!trackMouse) return;
    if (touchStartX.current === 0) return;
    touchEndX.current = e.clientX;
    touchEndY.current = e.clientY;
  };

  const handleMouseUp = () => {
    if (!trackMouse) return;
    if (touchStartX.current === 0) return;
    handleTouchEnd();
  };

  return {
    onTouchStart: handleTouchStart,
    onTouchMove: handleTouchMove,
    onTouchEnd: handleTouchEnd,
    ...(trackMouse && {
      onMouseDown: handleMouseDown as any,
      onMouseMove: handleMouseMove as any,
      onMouseUp: handleMouseUp as any,
    }),
  };
}

/**
 * Hook pour détecter les swipes sur un élément
 */
export function useSwipeElement(
  elementRef: React.RefObject<HTMLElement>,
  callbacks: SwipeCallbacks,
  options: SwipeOptions = {}
) {
  const {
    threshold = 50,
    preventDefaultTouchmoveEvent = false,
    trackMouse = false,
  } = options;

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    let touchStartX = 0;
    let touchStartY = 0;
    let touchEndX = 0;
    let touchEndY = 0;

    const handleTouchStart = (e: globalThis.TouchEvent) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    };

    const handleTouchMove = (e: globalThis.TouchEvent) => {
      if (preventDefaultTouchmoveEvent) {
        e.preventDefault();
      }
      touchEndX = e.touches[0].clientX;
      touchEndY = e.touches[0].clientY;
    };

    const handleTouchEnd = () => {
      const distanceX = touchStartX - touchEndX;
      const distanceY = touchStartY - touchEndY;
      const absDistanceX = Math.abs(distanceX);
      const absDistanceY = Math.abs(distanceY);

      const isHorizontalSwipe = absDistanceX > absDistanceY;

      if (isHorizontalSwipe && absDistanceX > threshold) {
        if (distanceX > 0) {
          callbacks.onSwipeLeft?.();
          callbacks.onSwipe?.('left');
        } else {
          callbacks.onSwipeRight?.();
          callbacks.onSwipe?.('right');
        }
      } else if (!isHorizontalSwipe && absDistanceY > threshold) {
        if (distanceY > 0) {
          callbacks.onSwipeUp?.();
          callbacks.onSwipe?.('up');
        } else {
          callbacks.onSwipeDown?.();
          callbacks.onSwipe?.('down');
        }
      }

      touchStartX = 0;
      touchStartY = 0;
      touchEndX = 0;
      touchEndY = 0;
    };

    // Support souris
    const handleMouseDown = (e: MouseEvent) => {
      if (!trackMouse) return;
      touchStartX = e.clientX;
      touchStartY = e.clientY;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!trackMouse || touchStartX === 0) return;
      touchEndX = e.clientX;
      touchEndY = e.clientY;
    };

    const handleMouseUp = () => {
      if (!trackMouse || touchStartX === 0) return;
      handleTouchEnd();
    };

    // Ajouter les listeners
    element.addEventListener('touchstart', handleTouchStart);
    element.addEventListener('touchmove', handleTouchMove);
    element.addEventListener('touchend', handleTouchEnd);

    if (trackMouse) {
      element.addEventListener('mousedown', handleMouseDown);
      element.addEventListener('mousemove', handleMouseMove);
      element.addEventListener('mouseup', handleMouseUp);
    }

    // Nettoyer
    return () => {
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchmove', handleTouchMove);
      element.removeEventListener('touchend', handleTouchEnd);

      if (trackMouse) {
        element.removeEventListener('mousedown', handleMouseDown);
        element.removeEventListener('mousemove', handleMouseMove);
        element.removeEventListener('mouseup', handleMouseUp);
      }
    };
  }, [elementRef, callbacks, threshold, preventDefaultTouchmoveEvent, trackMouse]);
}
