import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { VesselService } from './vessel.service';

@Component({
  selector: 'app-vessel-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './vessel-form.component.html',
  styleUrls: ['./vessel-form.component.css']
})
export class VesselFormComponent implements OnInit {
  form: FormGroup;
  id: string | null = null;
  loading = false;
  formError: string | null = null;
  successMessage: string | null = null;

  constructor(
    private fb: FormBuilder,
    private svc: VesselService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      imoNumber: ['', Validators.required],
      name: ['', Validators.required],
      type: ['', Validators.required],
      operator: ['', Validators.required]
    });

    this.id = this.route.snapshot.paramMap.get('id');
    if (this.id) {
      this.loading = true;
      this.svc.get(this.id).subscribe({
        next: (v) => {
          this.form.patchValue({
            imoNumber: v.imoNumber,
            name: v.name,
            type: v.type,
            operator: v.operator
          });
          this.loading = false;
        },
        error: (err) => {
          console.error('Failed to load vessel', err);
          this.formError = 'Failed to load vessel';
          this.loading = false;
        }
      });
    }
  }

  save(): void {
    this.formError = null;
    this.successMessage = null;
    this.form.markAllAsTouched();

    if (this.form.invalid) {
      this.formError = 'Please fix the form errors before saving.';
      return;
    }

    const dto = this.form.getRawValue();
    this.loading = true;

    if (this.id) {
      const numericId = Number(this.id);
      this.svc.update(numericId, dto).subscribe({
        next: () => {
          this.loading = false;
          this.successMessage = 'Vessel updated successfully.';
          setTimeout(() => this.router.navigate(['/dashboard/vessels']), 1200);
        },
        error: (err) => {
          console.error('Update vessel failed', err);
          this.loading = false;
          this.handleError(err, 'Update failed');
        }
      });
    } else {
      this.svc.create(dto).subscribe({
        next: () => {
          this.loading = false;
          this.successMessage = 'Vessel created successfully.';
          setTimeout(() => this.router.navigate(['/dashboard/vessels']), 1200);
        },
        error: (err) => {
          console.error('Create vessel failed', err);
          this.loading = false;
          this.handleError(err, 'Create failed');
        }
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/dashboard/vessels']);
  }

  private handleError(err: any, fallback: string): void {
    if (err?.error) {
      if (Array.isArray(err.error)) {
        this.formError = err.error.join('; ');
      } else {
        this.formError = err.error?.message || JSON.stringify(err.error);
      }
    } else {
      this.formError = err?.message || fallback;
    }
  }
}
