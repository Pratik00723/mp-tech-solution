/**
 * Toast/Notification system
 * Lightweight, accessible notification manager
 */

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastOptions {
  duration?: number; // ms, 0 = persistent
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top-center' | 'bottom-center';
  action?: {
    label: string;
    callback: () => void;
  };
}

class ToastManager {
  private container: HTMLElement | null = null;
  private toasts: Map<string, HTMLElement> = new Map();
  private counter = 0;

  constructor() {
    this.initContainer();
  }

  private initContainer() {
    this.container = document.getElementById('toast-container');
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.id = 'toast-container';
      this.container.setAttribute('role', 'region');
      this.container.setAttribute('aria-live', 'polite');
      this.container.setAttribute('aria-atomic', 'true');
      this.setupContainerStyles();
      document.body.appendChild(this.container);
    }
  }

  private setupContainerStyles() {
    if (!this.container) return;
    this.container.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 12px;
      pointer-events: none;
      max-width: 400px;
    `;
  }

  show(message: string, type: ToastType = 'info', options: ToastOptions = {}) {
    if (!this.container) this.initContainer();

    const id = `toast-${++this.counter}`;
    const duration = options.duration ?? 4000;
    const position = options.position ?? 'top-right';

    const toast = document.createElement('div');
    toast.id = id;
    toast.className = `toast toast-${type}`;
    toast.setAttribute('role', 'status');

    const icons = {
      success: '✓',
      error: '✕',
      warning: '⚠',
      info: 'ℹ',
    };

    const bgColors = {
      success: '#d4edda',
      error: '#f8d7da',
      warning: '#fff3cd',
      info: '#d1ecf1',
    };

    const textColors = {
      success: '#155724',
      error: '#721c24',
      warning: '#856404',
      info: '#0c5460',
    };

    const borderColors = {
      success: '#c3e6cb',
      error: '#f5c6cb',
      warning: '#ffeeba',
      info: '#bee5eb',
    };

    toast.style.cssText = `
      background-color: ${bgColors[type]};
      color: ${textColors[type]};
      border: 1px solid ${borderColors[type]};
      border-radius: 8px;
      padding: 16px;
      display: flex;
      align-items: center;
      gap: 12px;
      font-family: var(--font-body, 'IBM Plex Sans', sans-serif);
      font-size: 14px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      pointer-events: auto;
      animation: slideInRight 0.3s ease-out;
      min-width: 300px;
    `;

    const icon = document.createElement('span');
    icon.textContent = icons[type];
    icon.style.cssText = `
      font-weight: bold;
      font-size: 18px;
      flex-shrink: 0;
    `;

    const content = document.createElement('div');
    content.style.flex = '1';
    content.textContent = message;

    toast.appendChild(icon);
    toast.appendChild(content);

    if (options.action) {
      const btn = document.createElement('button');
      btn.textContent = options.action.label;
      btn.style.cssText = `
        background: transparent;
        border: none;
        color: inherit;
        cursor: pointer;
        font-weight: 600;
        text-decoration: underline;
        padding: 0;
        margin-left: 12px;
        flex-shrink: 0;
      `;
      btn.addEventListener('click', () => {
        options.action!.callback();
        this.remove(id);
      });
      toast.appendChild(btn);
    }

    const closeBtn = document.createElement('button');
    closeBtn.innerHTML = '&times;';
    closeBtn.setAttribute('aria-label', 'Close notification');
    closeBtn.style.cssText = `
      background: transparent;
      border: none;
      color: inherit;
      cursor: pointer;
      font-size: 20px;
      padding: 0;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    `;
    closeBtn.addEventListener('click', () => this.remove(id));
    toast.appendChild(closeBtn);

    this.container!.appendChild(toast);
    this.toasts.set(id, toast);

    if (duration > 0) {
      setTimeout(() => this.remove(id), duration);
    }

    return id;
  }

  remove(id: string) {
    const toast = this.toasts.get(id);
    if (!toast) return;

    toast.style.animation = 'slideOutRight 0.3s ease-out forwards';
    setTimeout(() => {
      toast.remove();
      this.toasts.delete(id);
    }, 300);
  }

  success(message: string, options?: ToastOptions) {
    return this.show(message, 'success', options);
  }

  error(message: string, options?: ToastOptions) {
    return this.show(message, 'error', options);
  }

  warning(message: string, options?: ToastOptions) {
    return this.show(message, 'warning', options);
  }

  info(message: string, options?: ToastOptions) {
    return this.show(message, 'info', options);
  }
}

// CSS animations for toasts
const toastStyles = `
  @keyframes slideInRight {
    from {
      opacity: 0;
      transform: translateX(100%);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  @keyframes slideOutRight {
    from {
      opacity: 1;
      transform: translateX(0);
    }
    to {
      opacity: 0;
      transform: translateX(100%);
    }
  }
`;

// Inject styles
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    const style = document.createElement('style');
    style.textContent = toastStyles;
    document.head.appendChild(style);
  });
} else {
  const style = document.createElement('style');
  style.textContent = toastStyles;
  document.head.appendChild(style);
}

export const toast = new ToastManager();
export default toast;
