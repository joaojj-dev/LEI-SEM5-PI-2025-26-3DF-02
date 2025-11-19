import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RepresentativeService } from './representative.service';

@Component({
  selector: 'app-representative-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './representative-form.component.html',
  styleUrls: ['./representative-form.component.css']
})
export class RepresentativeFormComponent implements OnInit {
  form: FormGroup;

  id: string | null = null;
  @Input() idOverride?: string | null;
  @Input() initialModel?: any;
  @Output() saved = new EventEmitter<void>();
  loading = false;
  formError: string | null = null;
  isEditing = false;

  private initialFormState: any = null;

  // Determine if form can be cleared
  get canClear(): boolean {
    if (!this.form) return false;
    const cur = this.form.getRawValue();
    const init = this.initialFormState || {};
    const keys = new Set<string>([...Object.keys(init), ...Object.keys(cur)]);
    for (const k of keys) {
      const a = init[k];
      const b = cur[k];
      const na = a == null ? '' : String(a).trim();
      const nb = b == null ? '' : String(b).trim();
      if (na !== nb) return true;
    }
    return false;
  }

  constructor(
    private fb: FormBuilder,
    private svc: RepresentativeService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (this.idOverride != null) {
      this.id = this.idOverride;
    } else {
      this.id = this.route.snapshot.paramMap.get('id');
    }

    this.form = this.fb.group({
      name: ['', Validators.required],
      citizenId: ['', Validators.required],
      nationality: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      organizationId: [null, Validators.required],
      isActive: [true]
    });

    this.isEditing = !!this.id;

    if (this.initialModel) {
      this.form.patchValue(this.initialModel as any);
      // store snapshot
      this.initialFormState = this.form.getRawValue();
      return;
    }

    if (this.id) {
      this.loading = true;
      this.svc.get(Number(this.id)).subscribe(r => {
        this.form.patchValue({
          name: r.name,
          citizenId: r.citizenId,
          nationality: r.nationality,
          email: r.email,
          phone: r.phone,
          organizationId: r.organizationId,
          isActive: r.isActive
        } as any);
        this.loading = false;
        // snapshot after load
        this.initialFormState = this.form.getRawValue();
      }, err => { this.loading = false; console.error(err); this.formError = 'Failed to load representative'; });
    } else {
      // not editing and no initialModel -> snapshot defaults
      this.initialFormState = this.form.getRawValue();
    }
  }

  save(): void {
    this.formError = null;
    this.form.markAllAsTouched();
    if (!this.form.valid) { this.formError = 'Please fix form errors'; return; }
    const raw = this.form.getRawValue();
    const dto = {
      Name: raw.name,
      CitizenId: raw.citizenId,
      Nationality: raw.nationality,
      Email: raw.email,
      Phone: raw.phone,
      OrganizationId: Number(raw.organizationId),
      IsActive: raw.isActive
    };
    this.loading = true;
    if (this.id) {
      this.svc.update(Number(this.id), dto).subscribe(() => { this.loading = false; this.router.navigate(['/dashboard/representatives']); }, err => { this.loading = false; this.formError = 'Update failed'; console.error(err); });
    } else {
      this.svc.create(dto).subscribe(() => {
        this.loading = false;
        if (this.saved.observers && this.saved.observers.length) {
          this.saved.emit();
        } else {
          this.router.navigate(['/dashboard/representatives']);
        }
      }, err => { this.loading = false; this.formError = 'Create failed'; console.error(err); });
    }
  }

  // Handle cancel action
  cancel(): void {
    if (this.saved.observers && this.saved.observers.length) {
      this.saved.emit();
    } else {
      this.router.navigate(['/dashboard/representatives']);
    }
  }

  // Handle clear action
  clear(): void {
    this.formError = null;
    this.loading = false;
    if (this.initialFormState) {
      this.form.reset(this.initialFormState);
    } else {
      this.form.reset();
    }
    this.form.markAsPristine();
    this.form.markAsUntouched();
  }
}
