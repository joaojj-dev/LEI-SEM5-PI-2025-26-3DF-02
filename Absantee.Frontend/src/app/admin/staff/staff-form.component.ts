import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, FormGroup, FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { StaffService } from './staff.service';
import { FeedbackService } from '../../services/feedback.service';

@Component({
  selector: 'app-staff-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './staff-form.component.html',
  styleUrls: ['./staff-form.component.css']
})
export class StaffFormComponent implements OnInit {
  private readonly scheduleDays = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];

  dayOffFlags: Record<string, boolean> = {};
  form: FormGroup;
  id: string | null = null;
  @Input() idOverride?: string | null;
  @Input() initialModel?: any;
  @Output() saved = new EventEmitter<void>();
  loading = false;
  formError: string | null = null;
  successMessage: string | null = null;
  isEditing = false;
  private initialFormState: any = null;

  constructor(private fb: FormBuilder, private svc: StaffService, private router: Router, private route: ActivatedRoute, private feedbackService: FeedbackService) {
  }

  ngOnInit(): void {
    this.form = this.fb.group({
      mecanographicNumber: ['', Validators.required],
      shortName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      qualificationIds: [[]],
      // operational window
      mondayStart: [''], mondayEnd: [''],
      tuesdayStart: [''], tuesdayEnd: [''],
      wednesdayStart: [''], wednesdayEnd: [''],
      thursdayStart: [''], thursdayEnd: [''],
      fridayStart: [''], fridayEnd: [''],
      saturdayStart: [''], saturdayEnd: [''],
      sundayStart: [''], sundayEnd: [''],
      status: ['available', Validators.required],
      organizationId: [null, Validators.required]
    });

    // Determine id: prefer idOverride, otherwise route param. If initialModel provided, treat as create/edit based on it
    if (this.initialModel) {
      // apply initial model values into the form and treat as not editing unless an id is present
      this.form.patchValue(this.initialModel as any);
      this.isEditing = !!(this.initialModel && (this.initialModel.id != null));
      // store snapshot
      this.initialFormState = this.form.getRawValue();
    }

    if (this.idOverride != null) {
      this.id = this.idOverride;
    } else if (!this.initialModel) {
      this.id = this.route.snapshot.paramMap.get('id');
    }
    this.isEditing = this.isEditing || !!this.id;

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
    this.svc.getQualifications().subscribe({ next: (data) => { this.qualifications = data || []; }, error: (err) => { console.error('Failed to load qualifications', err); } });

    if (!this.initialFormState) {
      this.initialFormState = this.form.getRawValue();
    }

    // initialize dayOffFlags based on current form values (all false by default)
    this.initializeDayOffFlagsFromForm();
  }

  qualifications: Array<{ id: number; code: string; name: string; }> = [];

  // toggle qualification id in the reactive form array
  onQualificationCheckboxChange(event: Event, id: number): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.toggleQualification(id, checked);
  }

  toggleQualification(id: number, checked: boolean): void {
    const cur = Array.isArray(this.form.get('qualificationIds')?.value) ? [...this.form.get('qualificationIds')?.value] : [];
    const idx = cur.indexOf(id);
    if (checked && idx === -1) cur.push(id);
    if (!checked && idx !== -1) cur.splice(idx, 1);
    // ensure numbers
    const normalized = cur.map((x:any) => Number(x)).filter((n:number) => !isNaN(n));
    this.form.patchValue({ qualificationIds: normalized });
  }

  // save/create staff
  onSubmit(): void {
    this.formError = null;
    this.successMessage = null;
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.formError = 'Please fix the errors in the form';
      // show red popup
      this.feedbackService.showError('Please correct the validation errors in the form');
      return;
    }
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
        this.loading = false;
        this.successMessage = this.isEditing ? 'Staff updated successfully.' : 'Staff created successfully.';
        // show green popup
        this.feedbackService.showSuccess(this.successMessage);
        setTimeout(() => {
          // If embedded (parent listening), emit saved; otherwise navigate as before
          if (this.saved.observers && this.saved.observers.length) {
            this.saved.emit();
          } else {
            this.router.navigate(['/dashboard/staff']);
          }
        }, 700);
      },
      error: (err: any) => {
        this.loading = false;
        console.error(err);
        const server = err?.error;
        if (err?.status === 400 && server && typeof server === 'object' && server.errors && typeof server.errors === 'object') {
          Object.keys(this.form.controls).forEach(k => this.form.get(k)?.setErrors(null));
          const allMsgs: string[] = [];
          for (const key of Object.keys(server.errors)) {
            const msgs = server.errors[key] || [];
            const joined = Array.isArray(msgs) ? msgs.join(' ') : String(msgs || '');
            allMsgs.push(joined);
            const tryKeys = [key, key.charAt(0).toLowerCase() + key.slice(1), key.toLowerCase()];
            let applied = false;
            for (const tk of tryKeys) {
              const ctrl = this.form.get(tk);
              if (ctrl) {
                ctrl.setErrors({ server: joined });
                ctrl.markAsTouched();
                applied = true;
                break;
              }
            }
            if (!applied) {
            }
          }
          this.formError = allMsgs.join(' ');
          return;
        }
        this.formError = typeof server === 'string' ? server : (err?.message || 'Save failed');
      }
    });
  }

  // cancel: when embedded, emit saved to let parent close panel; otherwise navigate
  onCancel(): void {
    if (this.saved.observers && this.saved.observers.length) {
      this.saved.emit();
    } else {
      this.router.navigate(['/dashboard/staff']);
    }
  }

  // Reset the form back to the initial state (used by Clear button in embedded mode)
  resetForm(): void {
    this.formError = null;
    this.successMessage = null;
    this.loading = false;
    if (this.initialFormState) {
      this.form.reset(this.initialFormState);
    } else {
      this.form.reset();
    }
    // reset dayOff flags and ensure controls are enabled/disabled accordingly
    this.initializeDayOffFlagsFromForm();
    this.form.markAsPristine();
    this.form.markAsUntouched();
  }

  private initializeDayOffFlagsFromForm(): void {
    for (const key of this.scheduleDays) {
      const startCtrl = this.form.get(key + 'Start');
      const endCtrl = this.form.get(key + 'End');
      if (!this.isEditing) {
        this.dayOffFlags[key] = false;
        startCtrl?.enable({emitEvent:false});
        endCtrl?.enable({emitEvent:false});
        continue;
      }
      const start = (startCtrl?.value || '').toString().trim();
      const end = (endCtrl?.value || '').toString().trim();
      const isOff = !start && !end;
      this.dayOffFlags[key] = isOff;
      if (isOff) {
        startCtrl?.disable({emitEvent:false});
        endCtrl?.disable({emitEvent:false});
      } else {
        startCtrl?.enable({emitEvent:false});
        endCtrl?.enable({emitEvent:false});
      }
    }
  }

  // Toggle day-off for a day from the template checkbox
  onToggleDayOffForm(event: Event, dayKey: string): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.setDayOffState(dayKey, checked);
  }

  // Set the day-off state programmatically: patch form and disable/enable controls
  private setDayOffState(dayKey: string, isOff: boolean): void {
    this.dayOffFlags[dayKey] = !!isOff;
    const startKey = dayKey + 'Start';
    const endKey = dayKey + 'End';
    const startCtrl = this.form.get(startKey);
    const endCtrl = this.form.get(endKey);
    if (isOff) {
      // clear values and disable
      startCtrl?.setValue('');
      endCtrl?.setValue('');
      startCtrl?.disable({emitEvent:false});
      endCtrl?.disable({emitEvent:false});
    } else {
      // enable controls so user can provide values
      startCtrl?.enable({emitEvent:false});
      endCtrl?.enable({emitEvent:false});
    }
  }
}
