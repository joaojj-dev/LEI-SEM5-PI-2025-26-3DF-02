import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FeedbackService, FeedbackType } from './feedback.service';
import { CustomToastService } from './custom-toast.service';

class MockToast {
  showSuccess = jasmine.createSpy('showSuccess');
  showError = jasmine.createSpy('showError');
  showWarning = jasmine.createSpy('showWarning');
  showInfo = jasmine.createSpy('showInfo');
}

class MockSnackBar {
  open = jasmine.createSpy('open');
}

describe('FeedbackService (US 3.1.4)', () => {
  let service: FeedbackService;
  let toast: MockToast;
  let snack: MockSnackBar;

  beforeEach(() => {
    toast = new MockToast();
    snack = new MockSnackBar();

    TestBed.configureTestingModule({
      providers: [
        FeedbackService,
        { provide: CustomToastService, useValue: toast },
        { provide: MatSnackBar, useValue: snack }
      ]
    });

    service = TestBed.inject(FeedbackService);
  });

  it('should call CustomToastService.showSuccess on showSuccess', () => {
    service.showSuccess('OK', 123);
    expect(toast.showSuccess).toHaveBeenCalledWith('OK', 123);
  });

  it('should call CustomToastService.showError on showError', () => {
    service.showError('Fail');
    expect(toast.showError).toHaveBeenCalledWith('Fail', jasmine.any(Number));
  });

  it('should open snackbar for field errors', () => {
    service.showFieldError('email', 'Invalid');
    expect(snack.open).toHaveBeenCalledWith('email: Invalid', 'Close', jasmine.objectContaining({ panelClass: ['error-snackbar'] }));
  });

  it('should route generic FeedbackMessage to right method', () => {
    spyOn(service, 'showSuccess');
    service.showMessage({ message: 'ok', type: FeedbackType.SUCCESS, duration: 10 });
    expect(service.showSuccess).toHaveBeenCalledWith('ok', 10);
  });
});

