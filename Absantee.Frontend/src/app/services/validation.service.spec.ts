import { TestBed } from '@angular/core/testing';
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
import { ValidationService } from './validation.service';

/**
 * US 3.1.5: ValidationService - Form Validation Tests
 * Tests for form validation utilities used across all forms in the SPA
 */
describe('US 3.1.5: ValidationService - Form Validation', () => {
  let service: ValidationService;
  let formBuilder: FormBuilder;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ValidationService, FormBuilder]
    });
    service = TestBed.inject(ValidationService);
    formBuilder = TestBed.inject(FormBuilder);
  });

  describe('Service Initialization', () => {
    it('should be created', () => {
      expect(service).toBeTruthy();
    });
  });

  describe('validateForm - Form-wide Validation', () => {
    it('should return true for valid form', () => {
      const form = formBuilder.group({
        name: ['Test Name', Validators.required],
        email: ['test@test.com', [Validators.required, Validators.email]]
      });

      const result = service.validateForm(form);
      expect(result).toBeTrue();
    });

    it('should return false for invalid form', () => {
      const form = formBuilder.group({
        name: ['', Validators.required],
        email: ['invalid-email', Validators.email]
      });

      const result = service.validateForm(form);
      expect(result).toBeFalse();
    });

    it('should mark all controls as touched', () => {
      const form = formBuilder.group({
        name: ['', Validators.required],
        email: ['', Validators.required]
      });

      expect(form.get('name')?.touched).toBeFalse();
      expect(form.get('email')?.touched).toBeFalse();

      service.validateForm(form);

      expect(form.get('name')?.touched).toBeTrue();
      expect(form.get('email')?.touched).toBeTrue();
    });

    it('should validate nested form groups', () => {
      const form = formBuilder.group({
        personalInfo: formBuilder.group({
          name: ['', Validators.required],
          age: [0, Validators.min(18)]
        }),
        contactInfo: formBuilder.group({
          email: ['invalid', Validators.email],
          phone: ['', Validators.required]
        })
      });

      const result = service.validateForm(form);
      expect(result).toBeFalse();

      const personalInfo = form.get('personalInfo') as FormGroup;
      expect(personalInfo.get('name')?.touched).toBeTrue();
      expect(personalInfo.get('age')?.touched).toBeTrue();

      const contactInfo = form.get('contactInfo') as FormGroup;
      expect(contactInfo.get('email')?.touched).toBeTrue();
      expect(contactInfo.get('phone')?.touched).toBeTrue();
    });

    it('should handle form with no validators', () => {
      const form = formBuilder.group({
        optionalField: ['']
      });

      const result = service.validateForm(form);
      expect(result).toBeTrue();
    });
  });

  describe('validateField - Individual Field Validation', () => {
    it('should return true for valid field', () => {
      const control = new FormControl('Valid Value', Validators.required);
      const result = service.validateField(control);
      expect(result).toBeTrue();
    });

    it('should return false for invalid field', () => {
      const control = new FormControl('', Validators.required);
      const result = service.validateField(control);
      expect(result).toBeFalse();
    });

    it('should mark field as touched', () => {
      const control = new FormControl('', Validators.required);
      expect(control.touched).toBeFalse();

      service.validateField(control);
      expect(control.touched).toBeTrue();
    });

    it('should return true for null control', () => {
      const result = service.validateField(null);
      expect(result).toBeTrue();
    });

    it('should return true for undefined control', () => {
      const result = service.validateField(undefined as any);
      expect(result).toBeTrue();
    });
  });

  describe('getErrorMessage - Required Validation', () => {
    it('should return required error message', () => {
      const control = new FormControl('', Validators.required);
      control.markAsTouched();

      const message = service.getErrorMessage(control, 'Name');
      expect(message).toBe('Name is required');
    });

    it('should return empty string for untouched field with error', () => {
      const control = new FormControl('', Validators.required);
      const message = service.getErrorMessage(control, 'Name');
      expect(message).toBe('');
    });

    it('should return empty string for valid field', () => {
      const control = new FormControl('Valid', Validators.required);
      control.markAsTouched();

      const message = service.getErrorMessage(control, 'Name');
      expect(message).toBe('');
    });

    it('should return empty string for null control', () => {
      const message = service.getErrorMessage(null, 'Field');
      expect(message).toBe('');
    });
  });

  describe('getErrorMessage - Email Validation', () => {
    it('should return email error message', () => {
      const control = new FormControl('invalid-email', Validators.email);
      control.markAsTouched();

      const message = service.getErrorMessage(control, 'Email');
      expect(message).toBe('Email must be a valid email address');
    });

    it('should handle valid email', () => {
      const control = new FormControl('valid@test.com', Validators.email);
      control.markAsTouched();

      const message = service.getErrorMessage(control, 'Email');
      expect(message).toBe('');
    });
  });

  describe('getErrorMessage - MinLength Validation', () => {
    it('should return minlength error message', () => {
      const control = new FormControl('ab', Validators.minLength(5));
      control.markAsTouched();

      const message = service.getErrorMessage(control, 'Password');
      expect(message).toBe('Password must be at least 5 characters');
    });

    it('should handle valid minlength', () => {
      const control = new FormControl('abcdef', Validators.minLength(5));
      control.markAsTouched();

      const message = service.getErrorMessage(control, 'Password');
      expect(message).toBe('');
    });
  });

  describe('getErrorMessage - MaxLength Validation', () => {
    it('should return maxlength error message', () => {
      const control = new FormControl('This is a very long text', Validators.maxLength(10));
      control.markAsTouched();

      const message = service.getErrorMessage(control, 'Description');
      expect(message).toBe('Description must not exceed 10 characters');
    });

    it('should handle valid maxlength', () => {
      const control = new FormControl('Short', Validators.maxLength(10));
      control.markAsTouched();

      const message = service.getErrorMessage(control, 'Description');
      expect(message).toBe('');
    });
  });

  describe('getErrorMessage - Min Value Validation', () => {
    it('should return min error message', () => {
      const control = new FormControl(5, Validators.min(10));
      control.markAsTouched();

      const message = service.getErrorMessage(control, 'Age');
      expect(message).toBe('Age must be at least 10');
    });

    it('should handle valid min value', () => {
      const control = new FormControl(15, Validators.min(10));
      control.markAsTouched();

      const message = service.getErrorMessage(control, 'Age');
      expect(message).toBe('');
    });

    it('should handle zero as min value', () => {
      const control = new FormControl(-5, Validators.min(0));
      control.markAsTouched();

      const message = service.getErrorMessage(control, 'Quantity');
      expect(message).toBe('Quantity must be at least 0');
    });
  });

  describe('getErrorMessage - Max Value Validation', () => {
    it('should return max error message', () => {
      const control = new FormControl(150, Validators.max(100));
      control.markAsTouched();

      const message = service.getErrorMessage(control, 'Percentage');
      expect(message).toBe('Percentage must not exceed 100');
    });

    it('should handle valid max value', () => {
      const control = new FormControl(75, Validators.max(100));
      control.markAsTouched();

      const message = service.getErrorMessage(control, 'Percentage');
      expect(message).toBe('');
    });
  });

  describe('getErrorMessage - Pattern Validation', () => {
    it('should return phone pattern error message', () => {
      const control = new FormControl('invalid-phone', Validators.pattern(/^\+?[0-9]{10,15}$/));
      control.markAsTouched();

      const message = service.getErrorMessage(control, 'Phone Number');
      expect(message).toBe('Phone Number must be a valid phone number');
    });

    it('should return generic pattern error for non-phone fields', () => {
      const control = new FormControl('ABC', Validators.pattern(/^[0-9]+$/));
      control.markAsTouched();

      const message = service.getErrorMessage(control, 'Code');
      expect(message).toBe('Code format is invalid');
    });

    it('should handle valid pattern', () => {
      const control = new FormControl('+1234567890', Validators.pattern(/^\+?[0-9]{10,15}$/));
      control.markAsTouched();

      const message = service.getErrorMessage(control, 'Phone Number');
      expect(message).toBe('');
    });
  });

  describe('getErrorMessage - Custom Validators', () => {
    it('should return generic error for custom validators', () => {
      const control = new FormControl('test');
      control.setErrors({ custom: true });
      control.markAsTouched();

      const message = service.getErrorMessage(control, 'Field');
      expect(message).toBe('Field is invalid');
    });
  });

  describe('hasError - Error Detection', () => {
    it('should return true for touched invalid control', () => {
      const control = new FormControl('', Validators.required);
      control.markAsTouched();

      const result = service.hasError(control);
      expect(result).toBeTrue();
    });

    it('should return true for dirty invalid control', () => {
      const control = new FormControl('', Validators.required);
      control.markAsDirty();

      const result = service.hasError(control);
      expect(result).toBeTrue();
    });

    it('should return false for untouched invalid control', () => {
      const control = new FormControl('', Validators.required);

      const result = service.hasError(control);
      expect(result).toBeFalse();
    });

    it('should return false for valid control', () => {
      const control = new FormControl('Valid', Validators.required);
      control.markAsTouched();

      const result = service.hasError(control);
      expect(result).toBeFalse();
    });

    it('should return false for null control', () => {
      const result = service.hasError(null);
      expect(result).toBeFalse();
    });
  });

  describe('Real-world Form Scenarios', () => {
    it('should validate form with required fields', () => {
      const form = formBuilder.nonNullable.group({
        field1: [0, Validators.required],
        field2: ['', Validators.required],
        field3: [0, [Validators.required, Validators.min(1)]]
      });

      expect(service.validateForm(form)).toBeFalse();


      form.patchValue({
        field1: 1,
        field2: 'value',
        field3: 10
      });

      expect(service.validateForm(form)).toBeTrue();
    });

    it('should validate form with mixed validators', () => {
      const form = formBuilder.group({
        name: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        age: [0, [Validators.required, Validators.min(18)]]
      });

      expect(service.validateForm(form)).toBeFalse();

      form.patchValue({
        name: 'Test User',
        email: 'test@test.com',
        age: 25
      });

      expect(service.validateForm(form)).toBeTrue();
    });
  });

  describe('Multiple Error Conditions', () => {
    it('should return first error message when multiple errors exist', () => {
      const control = new FormControl('ab', [Validators.required, Validators.minLength(5), Validators.maxLength(3)]);
      control.markAsTouched();

      const message = service.getErrorMessage(control, 'Field');
      // Should return minlength error as it's checked first in the service
      expect(message).toContain('must be at least 5 characters');
    });

    it('should prioritize required error over other errors', () => {
      const control = new FormControl('', [Validators.required, Validators.email]);
      control.markAsTouched();

      const message = service.getErrorMessage(control, 'Email');
      expect(message).toBe('Email is required');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty form', () => {
      const form = formBuilder.group({});
      const result = service.validateForm(form);
      expect(result).toBeTrue();
    });

    it('should handle form with disabled controls', () => {
      const form = formBuilder.group({
        enabled: ['', Validators.required],
        disabled: [{ value: '', disabled: true }, Validators.required]
      });

      const result = service.validateForm(form);
      expect(result).toBeFalse(); // Only enabled field is validated
    });

    it('should handle control with no errors object', () => {
      const control = new FormControl('value');
      control.markAsTouched();

      const message = service.getErrorMessage(control, 'Field');
      expect(message).toBe('');
    });
  });
});

