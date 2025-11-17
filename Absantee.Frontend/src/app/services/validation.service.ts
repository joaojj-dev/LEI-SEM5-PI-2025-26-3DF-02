/**
 * US 3.1.4 - Validation Service
 * Provides utilities for form validation and error message generation
 */
import { Injectable } from '@angular/core';
import { FormGroup, AbstractControl } from '@angular/forms';

@Injectable({
  providedIn: 'root'
})
export class ValidationService {
  /**
   * Validate all fields in a form and mark them as touched
   * @param form The form to validate
   * @returns true if the form is valid, false otherwise
   */
  validateForm(form: FormGroup): boolean {
    Object.keys(form.controls).forEach(key => {
      const control = form.get(key);
      control?.markAsTouched();

      if (control instanceof FormGroup) {
        this.validateForm(control);
      }
    });
    return form.valid;
  }

  /**
   * Validate a specific field
   * @param control The form control to validate
   * @returns true if valid, false otherwise
   */
  validateField(control: AbstractControl | null): boolean {
    if (!control) return true;
    control.markAsTouched();
    return control.valid;
  }

  /**
   * Get a user-friendly error message for a form control
   * @param control The form control with the error
   * @param fieldName The display name of the field
   * @returns The error message or empty string if no errors
   */
  getErrorMessage(control: AbstractControl | null, fieldName: string): string {
    if (!control || !control.errors || !control.touched) {
      return '';
    }

    const errors = control.errors;

    if (errors['required']) {
      return `${fieldName} is required`;
    }
    if (errors['email']) {
      return `${fieldName} must be a valid email address`;
    }
    if (errors['minlength']) {
      const minLength = errors['minlength'].requiredLength;
      return `${fieldName} must be at least ${minLength} characters`;
    }
    if (errors['maxlength']) {
      const maxLength = errors['maxlength'].requiredLength;
      return `${fieldName} must not exceed ${maxLength} characters`;
    }
    if (errors['min']) {
      const min = errors['min'].min;
      return `${fieldName} must be at least ${min}`;
    }
    if (errors['max']) {
      const max = errors['max'].max;
      return `${fieldName} must not exceed ${max}`;
    }
    if (errors['pattern']) {
      // Provide specific message for phone field
      if (fieldName.toLowerCase().includes('phone')) {
        return `${fieldName} must be a valid phone number`;
      }
      return `${fieldName} format is invalid`;
    }

    // Generic error message for custom validators
    return `${fieldName} is invalid`;
  }

  /**
   * Check if a field has errors and has been touched or dirty
   * @param control The form control to check
   * @returns true if the field has errors and has been touched or dirty
   */
  hasError(control: AbstractControl | null): boolean {
    return !!(control && control.invalid && (control.touched || control.dirty));
  }

  /**
   * Get all error messages for a form
   * @param form The form to get errors from
   * @returns Map of field names to error messages
   */
  getAllErrors(form: FormGroup): Map<string, string> {
    const errors = new Map<string, string>();

    Object.keys(form.controls).forEach(key => {
      const control = form.get(key);
      if (control && control.invalid && control.touched) {
        const message = this.getErrorMessage(control, this.formatFieldName(key));
        if (message) {
          errors.set(key, message);
        }
      }
    });

    return errors;
  }

  /**
   * Format a field name for display (convert camelCase to Title Case)
   * @param fieldName The field name to format
   * @returns Formatted field name
   */
  private formatFieldName(fieldName: string): string {
    return fieldName
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .trim();
  }
}

