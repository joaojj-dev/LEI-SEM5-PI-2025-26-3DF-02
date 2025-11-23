import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, FormArray, ReactiveFormsModule } from '@angular/forms';
import { Organization } from './organization.model';
import { OrganizationService } from './organization.service';
import { FeedbackService } from '../../services/feedback.service';
import { ValidationService } from '../../services/validation.service';

@Component({
  selector: 'app-organization-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './organization-form.component.html',
  styleUrls: ['./organization-form.component.css']
})
export class OrganizationFormComponent implements OnInit {
  form!: FormGroup;
  idParam: number | null = null;
  loading = false;
  formError: string | null = null;
  successMessage: string | null = null;

  constructor(
    private fb: FormBuilder,
    private svc: OrganizationService,
    private route: ActivatedRoute,
    private router: Router,
    private feedback: FeedbackService,
    private validation: ValidationService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      legalName: ['', Validators.required],
      alternateName: ['', Validators.required],
      taxNumber: ['', Validators.required],
      idSao: ['', Validators.required],
      representatives: this.fb.array([])
    });

    const id = this.route.snapshot.paramMap.get('id');
    this.idParam = id ? Number(id) : null;
    if (this.idParam) {
      this.load(this.idParam);
    } else {
      this.addRepresentative();
    }
  }

  get reps(): FormArray { return this.form.get('representatives') as FormArray; }
  addRepresentative(): void {
    this.reps.push(this.fb.group({
      name: ['', Validators.required],
      citizenId: [''],
      nationality: [''],
      email: ['', [Validators.required, Validators.email]],
      phone: ['']
    }));
  }
  removeRepresentative(i: number): void { this.reps.removeAt(i); }

  private load(id: number): void {
    this.loading = true;
    this.svc.getById(id).subscribe({
      next: org => {
        this.form.patchValue({
          legalName: org.legalName,
          alternateName: org.alternateName,
          taxNumber: org.taxNumber,
          idSao: org.idSao
        });
        this.reps.clear();
        (org.representatives || []).forEach(r => this.reps.push(this.fb.group({
          name: [r.name, Validators.required],
          citizenId: [r.citizenId],
          nationality: [r.nationality],
          email: [r.email, [Validators.required, Validators.email]],
          phone: [r.phone]
        })));
        this.loading = false;
      },
      error: err => { console.error('[OrganizationForm] load error', err); this.formError = 'Failed to load organization.'; this.feedback.showError(this.formError); this.loading = false; }
    });
  }

  save(): void {
    this.formError = null; this.successMessage = null;
    Object.values(this.form.controls).forEach(c => c.markAsTouched());
    if (!this.validation.validateForm(this.form)) {
      this.formError = 'Please correct validation errors.';
      this.feedback.showError(this.formError);
      return;
    }
    const value = this.form.getRawValue();
    const payload: Partial<Organization> = {
      legalName: (value.legalName||'').trim(),
      alternateName: (value.alternateName||'').trim(),
      taxNumber: (value.taxNumber||'').trim(),
      idSao: (value.idSao||'').trim(),
      representatives: (value.representatives||[]).map((r:any)=>({
        name: (r.name||'').trim(),
        citizenId: (r.citizenId||'').trim(),
        nationality: (r.nationality||'').trim(),
        email: (r.email||'').trim(),
        phone: (r.phone||'').trim()
      }))
    };
    const isEdit = !!this.idParam;
    this.loading = true;
    const onError = (err:any)=>{ console.error('[OrganizationForm] save error', err); this.formError = err?.error?.error || err?.message || 'Erro ao gravar organização.'; this.feedback.showError(this.formError ?? 'Erro ao gravar organização.'); this.loading=false; };
    if (isEdit) {
      this.svc.update(this.idParam as number, payload).subscribe({
        next: () => { this.loading=false; this.successMessage='Organização atualizada'; this.feedback.showSuccess(this.successMessage); setTimeout(()=> this.router.navigate(['/dashboard/organizations']), 700); },
        error: onError
      });
    } else {
      this.svc.create(payload).subscribe({
        next: () => { this.loading=false; this.successMessage='Organização criada'; this.feedback.showSuccess(this.successMessage); setTimeout(()=> this.router.navigate(['/dashboard/organizations']), 700); },
        error: onError
      });
    }
  }

  cancel(): void { this.router.navigate(['/dashboard/organizations']); }
}
