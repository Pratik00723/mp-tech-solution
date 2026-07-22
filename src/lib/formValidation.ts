/**
 * Form validation utilities
 * Real-time validation with visual feedback
 */

export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: string) => boolean | string;
  message?: string;
}

export interface ValidationResult {
  valid: boolean;
  message: string;
}

export class FormValidator {
  private fields: Map<string, ValidationRule> = new Map();
  private errorElements: Map<string, HTMLElement> = new Map();
  private form: HTMLFormElement;

  constructor(formId: string, rules: Record<string, ValidationRule> = {}) {
    const form = document.getElementById(formId) as HTMLFormElement;
    if (!form) {
      throw new Error(`Form with id "${formId}" not found`);
    }
    this.form = form;

    // Register rules
    Object.entries(rules).forEach(([fieldName, rule]) => {
      this.registerField(fieldName, rule);
    });
  }

  registerField(fieldName: string, rule: ValidationRule) {
    this.fields.set(fieldName, rule);

    const input = this.form.querySelector(`[name="${fieldName}"]`) as HTMLInputElement;
    if (!input) return;

    // Find or create error element
    let errorEl = this.form.querySelector(`#${fieldName}Error`) as HTMLElement;
    if (!errorEl) {
      errorEl = document.createElement('span');
      errorEl.id = `${fieldName}Error`;
      errorEl.className = 'error-message';
      input.parentElement?.appendChild(errorEl);
    }
    this.errorElements.set(fieldName, errorEl);

    // Real-time validation on blur
    input.addEventListener('blur', () => this.validateField(fieldName));

    // Real-time validation on input (with slight delay)
    let timeout: number;
    input.addEventListener('input', () => {
      clearTimeout(timeout);
      timeout = window.setTimeout(() => {
        this.validateField(fieldName, true);
      }, 300);
    });
  }

  validateField(fieldName: string, silent = false): ValidationResult {
    const rule = this.fields.get(fieldName);
    const input = this.form.querySelector(`[name="${fieldName}"]`) as HTMLInputElement;
    const errorEl = this.errorElements.get(fieldName);

    if (!rule || !input) {
      return { valid: true, message: '' };
    }

    const value = input.value.trim();

    // Required check
    if (rule.required && !value) {
      const message = rule.message || `${fieldName} is required`;
      if (!silent) this.showError(input, errorEl, message);
      return { valid: false, message };
    }

    if (!value) {
      this.clearError(input, errorEl);
      return { valid: true, message: '' };
    }

    // Min length check
    if (rule.minLength && value.length < rule.minLength) {
      const message = rule.message || `Must be at least ${rule.minLength} characters`;
      if (!silent) this.showError(input, errorEl, message);
      return { valid: false, message };
    }

    // Max length check
    if (rule.maxLength && value.length > rule.maxLength) {
      const message = rule.message || `Must not exceed ${rule.maxLength} characters`;
      if (!silent) this.showError(input, errorEl, message);
      return { valid: false, message };
    }

    // Pattern check
    if (rule.pattern && !rule.pattern.test(value)) {
      const message = rule.message || `${fieldName} format is invalid`;
      if (!silent) this.showError(input, errorEl, message);
      return { valid: false, message };
    }

    // Custom validation
    if (rule.custom) {
      const result = rule.custom(value);
      if (result !== true) {
        const message = typeof result === 'string' ? result : rule.message || 'Invalid value';
        if (!silent) this.showError(input, errorEl, message);
        return { valid: false, message };
      }
    }

    // All valid
    this.clearError(input, errorEl);
    return { valid: true, message: '' };
  }

  validateAll(): boolean {
    let valid = true;
    this.fields.forEach((_, fieldName) => {
      const result = this.validateField(fieldName, false);
      if (!result.valid) valid = false;
    });
    return valid;
  }

  private showError(input: HTMLInputElement, errorEl: HTMLElement | undefined, message: string) {
    input.classList.add('error');
    input.setAttribute('aria-invalid', 'true');
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.style.display = 'block';
      errorEl.setAttribute('role', 'alert');
    }
  }

  private clearError(input: HTMLInputElement, errorEl: HTMLElement | undefined) {
    input.classList.remove('error');
    input.setAttribute('aria-invalid', 'false');
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.style.display = 'none';
    }
  }

  reset() {
    this.form.reset();
    this.fields.forEach((_, fieldName) => {
      const input = this.form.querySelector(`[name="${fieldName}"]`) as HTMLInputElement;
      const errorEl = this.errorElements.get(fieldName);
      this.clearError(input, errorEl);
    });
  }

  getFormData(): Record<string, string> {
    const data: Record<string, string> = {};
    const formData = new FormData(this.form);
    formData.forEach((value, key) => {
      data[key] = value as string;
    });
    return data;
  }
}

// Common validation patterns
export const ValidationPatterns = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^[\d\s\-\+\(\)]+$/, // Basic phone format
  url: /^https?:\/\/.+/,
  alphanumeric: /^[a-zA-Z0-9]+$/,
  nameCharacters: /^[a-zA-Z\s\-']+$/,
};

// Common validation rules
export const CommonRules = {
  email: {
    required: true,
    pattern: ValidationPatterns.email,
    message: 'Please enter a valid email address',
  },
  phone: {
    required: true,
    minLength: 7,
    pattern: ValidationPatterns.phone,
    message: 'Please enter a valid phone number',
  },
  name: {
    required: true,
    minLength: 2,
    maxLength: 100,
    pattern: ValidationPatterns.nameCharacters,
    message: 'Please enter a valid name (2-100 characters)',
  },
  message: {
    required: true,
    minLength: 10,
    maxLength: 5000,
    message: 'Message must be between 10-5000 characters',
  },
  password: {
    required: true,
    minLength: 8,
    custom: (value: string) => {
      if (!/[A-Z]/.test(value)) return 'Password must contain uppercase letter';
      if (!/[a-z]/.test(value)) return 'Password must contain lowercase letter';
      if (!/[0-9]/.test(value)) return 'Password must contain number';
      return true;
    },
  },
};

export default {
  FormValidator,
  ValidationPatterns,
  CommonRules,
};
