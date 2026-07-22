/**
 * Animation utilities using GSAP
 * Centralized animations for consistent, creative effects
 */

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const prefersReducedMotion = (): boolean => {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

// Page transition animations
export const pageTransitionIn = (element: HTMLElement, delay = 0) => {
  if (prefersReducedMotion()) return;

  gsap.from(element, {
    opacity: 0,
    y: 30,
    duration: 0.6,
    delay,
    ease: 'power2.out',
  });
};

// Staggered fade-in for multiple elements
export const staggerFadeIn = (selector: string, stagger = 0.1) => {
  if (prefersReducedMotion()) return;

  const elements = gsap.utils.toArray(selector) as HTMLElement[];
  gsap.from(elements, {
    opacity: 0,
    y: 20,
    duration: 0.5,
    stagger,
    ease: 'power2.out',
  });
};

// Scroll-triggered animations
export const scrollReveal = (selector: string, options = {}) => {
  if (prefersReducedMotion()) return;

  const defaultOptions = {
    opacity: 0,
    y: 50,
    scale: 0.95,
    duration: 0.6,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: selector,
      start: 'top 85%',
      toggleActions: 'play none none none',
    },
  };

  const elements = gsap.utils.toArray(selector) as HTMLElement[];
  elements.forEach((el) => {
    gsap.from(el, { ...defaultOptions, ...options });
  });
};

// Floating animation (continuous)
export const floatingAnimation = (element: HTMLElement) => {
  if (prefersReducedMotion()) return;

  gsap.to(element, {
    y: -10,
    duration: 3,
    ease: 'sine.inOut',
    repeat: -1,
    yoyo: true,
  });
};

// Pulse animation
export const pulseAnimation = (element: HTMLElement, duration = 2) => {
  if (prefersReducedMotion()) return;

  gsap.to(element, {
    scale: 1.05,
    boxShadow: '0 0 20px rgba(181, 101, 29, 0.6)',
    duration: duration / 2,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut',
  });
};

// Smooth scroll to element
export const smoothScrollTo = (element: HTMLElement | string, offset = 80) => {
  const target = typeof element === 'string' ? document.querySelector(element) : element;
  if (!target) return;

  gsap.to(window, {
    scrollTo: {
      y: target,
      offsetY: offset,
      autoKill: false,
    },
    duration: 1,
    ease: 'power2.inOut',
  });
};

// Number counter animation
export const countUp = (element: HTMLElement, target: number, duration = 2) => {
  const obj = { value: 0 };
  gsap.to(obj, {
    value: target,
    duration,
    ease: 'power2.out',
    onUpdate: () => {
      element.textContent = Math.round(obj.value).toString();
    },
  });
};

// Bounce-in animation
export const bounceIn = (element: HTMLElement, delay = 0) => {
  if (prefersReducedMotion()) return;

  gsap.from(element, {
    scale: 0,
    opacity: 0,
    duration: 0.6,
    delay,
    ease: 'back.out',
  });
};

// Shake animation (for errors)
export const shake = (element: HTMLElement) => {
  if (prefersReducedMotion()) return;

  gsap.to(element, {
    x: -5,
    duration: 0.1,
    repeat: 5,
    yoyo: true,
    ease: 'power1.inOut',
  });
};

// Slide in from side
export const slideInFromSide = (element: HTMLElement, direction: 'left' | 'right' = 'left', delay = 0) => {
  if (prefersReducedMotion()) return;

  const xStart = direction === 'left' ? -100 : 100;
  gsap.from(element, {
    x: xStart,
    opacity: 0,
    duration: 0.6,
    delay,
    ease: 'power2.out',
  });
};

// Text reveal animation
export const textReveal = (element: HTMLElement, delay = 0) => {
  if (prefersReducedMotion()) return;

  const text = element.textContent || '';
  element.textContent = '';

  const chars = text.split('').map(char => {
    const span = document.createElement('span');
    span.textContent = char;
    element.appendChild(span);
    return span;
  });

  gsap.from(chars, {
    opacity: 0,
    y: 20,
    duration: 0.4,
    stagger: 0.03,
    delay,
    ease: 'power2.out',
  });
};

export default {
  prefersReducedMotion,
  pageTransitionIn,
  staggerFadeIn,
  scrollReveal,
  floatingAnimation,
  pulseAnimation,
  smoothScrollTo,
  countUp,
  bounceIn,
  shake,
  slideInFromSide,
  textReveal,
};
