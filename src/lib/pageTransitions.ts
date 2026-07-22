/**
 * Page transition utilities
 * Smooth page transitions with animations
 */

import { gsap } from 'gsap';
import { prefersReducedMotion } from './animations';

export interface TransitionConfig {
  duration?: number;
  ease?: string;
  stagger?: number;
}

const defaultConfig: TransitionConfig = {
  duration: 0.5,
  ease: 'power2.inOut',
  stagger: 0.05,
};

/**
 * Fade out current page content
 */
export const fadeOutPage = (config: TransitionConfig = {}) => {
  const cfg = { ...defaultConfig, ...config };
  if (prefersReducedMotion()) return Promise.resolve();

  return gsap.to('main', {
    opacity: 0,
    duration: cfg.duration,
    ease: cfg.ease,
  });
};

/**
 * Fade in new page content
 */
export const fadeInPage = (config: TransitionConfig = {}) => {
  const cfg = { ...defaultConfig, ...config };
  if (prefersReducedMotion()) {
    gsap.set('main', { opacity: 1 });
    return Promise.resolve();
  }

  return gsap.from('main', {
    opacity: 0,
    duration: cfg.duration,
    ease: cfg.ease,
  });
};

/**
 * Slide transition - out to left, in from right
 */
export const slideTransition = (config: TransitionConfig = {}) => {
  const cfg = { ...defaultConfig, ...config };
  if (prefersReducedMotion()) {
    gsap.set('main', { opacity: 1, x: 0 });
    return Promise.resolve();
  }

  return gsap.from('main', {
    opacity: 0,
    x: 100,
    duration: cfg.duration,
    ease: cfg.ease,
  });
};

/**
 * Expand transition - scale up from center
 */
export const expandTransition = (config: TransitionConfig = {}) => {
  const cfg = { ...defaultConfig, ...config };
  if (prefersReducedMotion()) {
    gsap.set('main', { opacity: 1, scale: 1 });
    return Promise.resolve();
  }

  return gsap.from('main', {
    opacity: 0,
    scale: 0.95,
    duration: cfg.duration,
    ease: cfg.ease,
  });
};

/**
 * Initialize Astro page transitions
 */
export const initPageTransitions = () => {
  document.addEventListener('astro:before-preparation', async () => {
    if (prefersReducedMotion()) return;
    await fadeOutPage({ duration: 0.3 });
  });

  document.addEventListener('astro:page-load', () => {
    fadeInPage({ duration: 0.4 });
  });
};

/**
 * Scroll to top on page load (smooth)
 */
export const scrollToTopOnLoad = () => {
  document.addEventListener('astro:page-load', () => {
    if (prefersReducedMotion()) {
      window.scrollTo(0, 0);
    } else {
      gsap.to(window, {
        scrollTo: { y: 0 },
        duration: 0.5,
        ease: 'power2.out',
      });
    }
  });
};

export default {
  fadeOutPage,
  fadeInPage,
  slideTransition,
  expandTransition,
  initPageTransitions,
  scrollToTopOnLoad,
};
