/**
 * Touch and mobile interaction utilities
 * Swipe detection, touch feedback, mobile gestures
 */

export interface SwipeEvent {
  direction: 'left' | 'right' | 'up' | 'down';
  distance: number;
  velocity: number;
}

export interface SwipeOptions {
  minDistance?: number;
  minVelocity?: number;
  onSwipe?: (event: SwipeEvent) => void;
}

export class TouchHandler {
  private startX = 0;
  private startY = 0;
  private startTime = 0;
  private element: HTMLElement;
  private options: Required<SwipeOptions>;

  constructor(element: HTMLElement, options: SwipeOptions = {}) {
    this.element = element;
    this.options = {
      minDistance: options.minDistance ?? 50,
      minVelocity: options.minVelocity ?? 0.5,
      onSwipe: options.onSwipe ?? (() => {}),
    };

    this.init();
  }

  private init() {
    this.element.addEventListener('touchstart', this.handleTouchStart.bind(this));
    this.element.addEventListener('touchend', this.handleTouchEnd.bind(this));
  }

  private handleTouchStart(e: TouchEvent) {
    this.startX = e.touches[0].clientX;
    this.startY = e.touches[0].clientY;
    this.startTime = Date.now();
  }

  private handleTouchEnd(e: TouchEvent) {
    const endX = e.changedTouches[0].clientX;
    const endY = e.changedTouches[0].clientY;
    const endTime = Date.now();

    const diffX = endX - this.startX;
    const diffY = endY - this.startY;
    const distance = Math.sqrt(diffX * diffX + diffY * diffY);
    const time = endTime - this.startTime;
    const velocity = distance / time;

    if (distance < this.options.minDistance || velocity < this.options.minVelocity) {
      return;
    }

    let direction: 'left' | 'right' | 'up' | 'down';
    if (Math.abs(diffX) > Math.abs(diffY)) {
      direction = diffX > 0 ? 'right' : 'left';
    } else {
      direction = diffY > 0 ? 'down' : 'up';
    }

    this.options.onSwipe({
      direction,
      distance,
      velocity,
    });
  }

  destroy() {
    this.element.removeEventListener('touchstart', this.handleTouchStart.bind(this));
    this.element.removeEventListener('touchend', this.handleTouchEnd.bind(this));
  }
}

/**
 * Add touch ripple effect to buttons
 */
export const addRippleEffect = (element: HTMLElement) => {
  element.addEventListener('mousedown', (e) => {
    const rect = element.getBoundingClientRect();
    const ripple = document.createElement('span');
    const size = Math.max(rect.width, rect.height);
    const x = (e as MouseEvent).clientX - rect.left - size / 2;
    const y = (e as MouseEvent).clientY - rect.top - size / 2;

    ripple.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${size}px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.5);
      left: ${x}px;
      top: ${y}px;
      pointer-events: none;
      animation: ripple-effect 0.6s ease-out;
    `;

    if (element.style.position !== 'absolute' && element.style.position !== 'relative') {
      element.style.position = 'relative';
    }

    element.appendChild(ripple);

    setTimeout(() => ripple.remove(), 600);
  });
};

/**
 * Detect if device supports touch
 */
export const isTouchDevice = (): boolean => {
  return (
    typeof window !== 'undefined' &&
    (!!navigator.maxTouchPoints ||
      !!navigator.msMaxTouchPoints ||
      ('ontouchstart' in window) ||
      ('onmsgesturechange' in window))
  );
};

/**
 * Prevent scroll bounce on iOS
 */
export const preventScrollBounce = (element: HTMLElement) => {
  let lastY = 0;

  element.addEventListener('touchstart', (e) => {
    lastY = e.touches[0].clientY;
  });

  element.addEventListener('touchmove', (e) => {
    const currentY = e.touches[0].clientY;
    const isScrollingDown = currentY < lastY;
    const isScrollingUp = currentY > lastY;
    const isAtTop = element.scrollTop === 0;
    const isAtBottom = element.scrollHeight - element.scrollTop - element.clientHeight === 0;

    if ((isScrollingUp && isAtTop) || (isScrollingDown && isAtBottom)) {
      e.preventDefault();
    }

    lastY = currentY;
  });
};

/**
 * CSS for ripple effect
 */
export const rippleEffectStyles = `
  @keyframes ripple-effect {
    to {
      transform: scale(4);
      opacity: 0;
    }
  }
`;

// Inject ripple styles
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    const style = document.createElement('style');
    style.textContent = rippleEffectStyles;
    document.head.appendChild(style);
  });
} else {
  const style = document.createElement('style');
  style.textContent = rippleEffectStyles;
  document.head.appendChild(style);
}

export default {
  TouchHandler,
  addRippleEffect,
  isTouchDevice,
  preventScrollBounce,
};
