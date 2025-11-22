import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { FeedbackService } from '../../services/feedback.service';
import { ValidationService } from '../../services/validation.service';
import { QualificationService } from './qualification.service';

@Component({
  selector: 'app-qualification-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './qualification-form.component.html',
  styleUrls: ['./qualification-form.component.css']
})
export class QualificationFormComponent implements OnInit {
  form!: FormGroup;

  codeParam: string | null = null;
  loading = false;
  formError: string | null = null;
  successMessage: string | null = null;

  constructor(
    private fb: FormBuilder,
    private svc: QualificationService,
    private route: ActivatedRoute,
    private router: Router,
    private feedback: FeedbackService,
    private validation: ValidationService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      code: ['', Validators.required],
      name: ['', Validators.required],
      description: ['']
    });

    this.codeParam = this.route.snapshot.paramMap.get('code');
    if (this.codeParam) {
      this.form.get('code')?.disable();
      this.load(this.codeParam);
    }
  }

  private load(code: string): void {
    this.loading = true;
    this.svc.list(code).subscribe({
      next: res => {
        const item = res.find(q => q.code === code);
        if (item) {
          this.form.patchValue({
            code: item.code,
            name: item.name,
            description: item.description
          });
        }
        this.loading = false;
      },
      error: err => {
        console.error('[QualificationForm] load error', err);
        this.formError = 'Failed to load qualification.';
        this.feedback.showError(this.formError ?? 'Failed to load qualification.');
        this.loading = false;
      }
    });
  }

  save(): void {
    this.formError = null;
    this.successMessage = null;

    Object.values(this.form.controls).forEach(control => control.markAsTouched());
    if (!this.validation.validateForm(this.form)) {
      this.formError = 'Please correct validation errors.';
      this.feedback.showError(this.formError ?? 'Please correct validation errors.');
      return;
    }

    const value = this.form.getRawValue();
    const payload = {
      code: (value.code || '').trim(),
      name: (value.name || '').trim(),
      description: value.description
    };

    this.loading = true;
    const isEdit = !!this.codeParam;

    const onError = (err: any) => {
      console.error('[QualificationForm] save error', err);
      this.formError = err?.error?.error || err?.message || 'Erro ao gravar qualification.';
      this.feedback.showError(this.formError ?? 'Erro ao gravar qualification.');
      this.loading = false;
    };

    if (isEdit) {
      this.svc.update(this.codeParam as string, { name: payload.name, description: payload.description }).subscribe({
        next: () => {
          this.loading = false;
          this.successMessage = 'Qualification atualizada';
          this.feedback.showSuccess(this.successMessage);
          setTimeout(() => this.router.navigate(['/dashboard/qualifications']), 800);
        },
        error: onError
      });
    } else {
      this.svc.create(payload).subscribe({
        next: () => {
          this.loading = false;
          this.successMessage = 'Qualification criada';
          this.feedback.showSuccess(this.successMessage);
          setTimeout(() => this.router.navigate(['/dashboard/qualifications']), 800);
        },
        error: onError
      });
    }
  }

  cancel(): void {
    this.router.navigate(['/dashboard/qualifications']);
  }
}
