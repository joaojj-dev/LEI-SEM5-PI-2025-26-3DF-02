import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, FormGroup, FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { StaffService } from './staff.service';
import { FeedbackService } from '../../services/feedback.service';
import { ValidationService } from '../../services/validation.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-staff-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './staff-form.component.html',
  styleUrls: ['./staff-form.component.css']
})
export class StaffFormComponent implements OnInit {
  form: FormGroup;
  id: string | null = null;
  loading = false;
  formError: string | null = null;
  successMessage: string | null = null;
  isEditing = false;

  constructor(
    private fb: FormBuilder,
    private svc: StaffService,
    private router: Router,
    private route: ActivatedRoute,
    private feedbackService: FeedbackService,
    private validationService: ValidationService,
    private cdr: ChangeDetectorRef
  ) {
  }

  ngOnInit(): void {
    this.form = this.fb.group({
      mecanographicNumber: [''],
      shortName: ['', Validators.required],
      email: ['', [Validators.email]],
      phone: [''],
      // qualificationIds will contain numeric IDs only
      qualificationIds: [[]],
      // operational window
      mondayStart: [''], mondayEnd: [''],
      tuesdayStart: [''], tuesdayEnd: [''],
      wednesdayStart: [''], wednesdayEnd: [''],
      thursdayStart: [''], thursdayEnd: [''],
      fridayStart: [''], fridayEnd: [''],
      saturdayStart: [''], saturdayEnd: [''],
      sundayStart: [''], sundayEnd: [''],
      status: [''],
      organizationId: [null, Validators.required]
    });

    this.id = this.route.snapshot.paramMap.get('id');
    this.isEditing = !!this.id;
    if (this.id) {
      this.loading = true;
      this.svc.get(Number(this.id)).subscribe(s => {
        // map operationalWindow to form fields
        const op = s.operationalWindow || null;
        const mk = (day: any) => {
          if (!day || !day.TimeSlots || !day.TimeSlots.length) return {start: '', end: ''};
          const ts = day.TimeSlots[0];
          return {start: ts?.StartTime ?? '', end: ts?.EndTime ?? ''};
        };
        const m = op ? mk(op.Monday) : {start: '', end: ''};
        const tu = op ? mk(op.Tuesday) : {start: '', end: ''};
        const w = op ? mk(op.Wednesday) : {start: '', end: ''};
        const th = op ? mk(op.Thursday) : {start: '', end: ''};
        const f = op ? mk(op.Friday) : {start: '', end: ''};
        const sa = op ? mk(op.Saturday) : {start: '', end: ''};
        const su = op ? mk(op.Sunday) : {start: '', end: ''};

        this.form.patchValue({
          mecanographicNumber: s.mecanographicNumber,
          shortName: s.shortName,
          email: s.email,
          phone: s.phone,
          qualificationIds: (s as any).qualificationIds ? (s as any).qualificationIds.map((x:any)=>Number(x)).filter((n:number)=>!isNaN(n)) : [],
          mondayStart: m.start, mondayEnd: m.end,
          tuesdayStart: tu.start, tuesdayEnd: tu.end,
          wednesdayStart: w.start, wednesdayEnd: w.end,
          thursdayStart: th.start, thursdayEnd: th.end,
          fridayStart: f.start, fridayEnd: f.end,
          saturdayStart: sa.start, saturdayEnd: sa.end,
          sundayStart: su.start, sundayEnd: su.end,
          status: s.status,
          organizationId: s.organizationId
        } as any);
        this.loading = false;
      }, err => {
        this.loading = false;
        console.error(err);
        this.formError = 'Failed to load staff';
      });
    }
    // load qualifications list for selection
    this.loadQualifications();
  }

  qualifications: Array<{ id: number; code: string; name: string; }> = [];

  loadQualifications(): void {
    fetch(`${environment.apiUrl}/qualifications`)
      .then(r => r.json())
      .then((data: any[]) => {
        this.qualifications = (data || []).map(d => ({
          id: Number(d.id ?? d.Id),
          code: ((d.code ?? d.Code) || '').toString(),
          name: ((d.name ?? d.Name) || '').toString()
        }));
      })
      .catch(err => console.error('Failed to load qualifications', err));
  }

  // save/create staff
  onSubmit(): void {
    console.log('[US 3.1.4] onSubmit called');
    this.formError = null;
    this.successMessage = null;

    // Mark all fields as touched to show validation errors
    Object.keys(this.form.controls).forEach(key => {
      this.form.get(key)?.markAsTouched();
    });

    // US 3.1.4: Validate form
    if (this.form.invalid) {
      console.log('[US 3.1.4] Form validation failed');
      console.log('[DEBUG] shortName touched:', this.form.get('shortName')?.touched);
      console.log('[DEBUG] shortName invalid:', this.form.get('shortName')?.invalid);
      console.log('[DEBUG] shortName errors:', this.form.get('shortName')?.errors);
      console.log('[DEBUG] organizationId touched:', this.form.get('organizationId')?.touched);
      console.log('[DEBUG] organizationId invalid:', this.form.get('organizationId')?.invalid);
      console.log('[DEBUG] organizationId errors:', this.form.get('organizationId')?.errors);

      this.formError = 'Please fix the errors in the form';
      // US 3.1.4: Show validation error feedback
      this.feedbackService.showError('Please correct the validation errors in the form');

      // Force change detection to show field errors immediately
      setTimeout(() => {
        this.cdr.detectChanges();
        console.log('[DEBUG AFTER detectChanges] shortName touched:', this.form.get('shortName')?.touched);
        console.log('[DEBUG AFTER detectChanges] organizationId touched:', this.form.get('organizationId')?.touched);
      }, 0);

      return;
    }
    console.log('[US 3.1.4] Form validation passed');
    this.loading = true;

    const raw = this.form.get('qualificationIds')?.value || [];
    const normalized = Array.isArray(raw) ? raw.map((x:any)=>Number(x)).filter((n:number)=>!isNaN(n)) : [];
    this.form.patchValue({ qualificationIds: normalized });

    const rawVal = this.form.value;
    const dto: any = {
      mecanographicNumber: rawVal.mecanographicNumber,
      shortName: rawVal.shortName,
      email: rawVal.email,
      phone: rawVal.phone,
      qualificationIds: normalized,
      organizationId: rawVal.organizationId != null ? Number(rawVal.organizationId) : 0,
      status: rawVal.status || null
    };

    // build operationalWindow
    const op: any = {};
    const addDay = (label: string, startKey: string, endKey: string) => {
      const s = (this.form.get(startKey)?.value || '').toString().trim();
      const e = (this.form.get(endKey)?.value || '').toString().trim();
      if (!s && !e) return;
      op[label] = { TimeSlots: [{ StartTime: s || '', EndTime: e || '' }] };
    };
    addDay('Monday', 'mondayStart', 'mondayEnd');
    addDay('Tuesday', 'tuesdayStart', 'tuesdayEnd');
    addDay('Wednesday', 'wednesdayStart', 'wednesdayEnd');
    addDay('Thursday', 'thursdayStart', 'thursdayEnd');
    addDay('Friday', 'fridayStart', 'fridayEnd');
    addDay('Saturday', 'saturdayStart', 'saturdayEnd');
    addDay('Sunday', 'sundayStart', 'sundayEnd');
    dto.operationalWindow = Object.keys(op).length ? op : null;

    const req$ = this.isEditing ? this.svc.update(this.id ?? '', dto) : this.svc.create(dto);
    req$.subscribe({
      next: () => {
        console.log('[US 3.1.4] Staff created/updated successfully');
        this.loading = false;
        const message = this.isEditing ? 'Staff updated successfully.' : 'Staff created successfully.';
        this.successMessage = message;
        // US 3.1.4: Show success feedback
        console.log('[US 3.1.4] Calling feedbackService.showSuccess with message:', message);
        this.feedbackService.showSuccess(message);
        setTimeout(() => this.router.navigate(['/admin/staff']), 1500);
      },
      error: (err: any) => {
        console.log('[US 3.1.4] Create/update failed:', err);
        this.loading = false;
        console.error(err);
        this.formError = err?.error || err?.message || 'Save failed';
        // US 3.1.4: Error is already shown by ErrorInterceptor, but we keep the inline message too
      }
    });
  }

  onCancel(): void { this.router.navigate(['/admin/staff']); }

  /**
   * US 3.1.4: Get error message for a specific field
   */
  getFieldError(fieldName: string): string {
    const control = this.form.get(fieldName);
    const errorMsg = this.validationService.getErrorMessage(control, fieldName);
    if (errorMsg) {
      console.log(`[US 3.1.4] Field error for ${fieldName}:`, errorMsg);
    }
    return errorMsg;
  }

  /**
   * US 3.1.4: Check if a field has an error
   */
  hasFieldError(fieldName: string): boolean {
    const control = this.form.get(fieldName);
    const hasError = this.validationService.hasError(control);
    console.log(`[US 3.1.4] hasFieldError(${fieldName}):`, hasError, 'touched:', control?.touched, 'dirty:', control?.dirty, 'invalid:', control?.invalid);
    return hasError;
  }
}
