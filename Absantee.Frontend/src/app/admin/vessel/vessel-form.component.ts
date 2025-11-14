import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, FormGroup } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { VesselService } from './vessel.service';

@Component({
  selector: 'app-vessel-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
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
    // Initialize form here so FormBuilder is available
    this.form = this.fb.group({
      imoNumber: ['', Validators.required],
      name: ['', Validators.required],
      type: ['', Validators.required],
      operator: ['', Validators.required]
    });

    this.id = this.route.snapshot.paramMap.get('id');
    if (this.id) {
      const numericId = Number(this.id);
      this.loading = true;
      this.svc.get(String(numericId)).subscribe(v => {
        // Map model values to form controls (camelCase model already)
        const vessel = v as any;
        this.form.patchValue({
          imoNumber: vessel.imoNumber,
          name: vessel.name,
          type: vessel.type,
          operator: vessel.operator
        } as any);
        // Disable IMO number in edit mode (typically not editable)
        this.form.get('imoNumber')?.disable();
        this.loading = false;
      });
    }
  }

  save(): void {
    this.formError = null;
    this.successMessage = null;
    this.form.markAllAsTouched();
    if (!this.form.valid) {
      this.formError = 'Please fix the form errors before saving.';
      return;
    }
    const raw = this.form.getRawValue(); // getRawValue includes disabled fields
    // Map form values to backend DTO
    const dto: any = {
      ImoNumber: raw.imoNumber,
      Name: raw.name,
      Type: raw.type,
      Operator: raw.operator
    };
    this.loading = true;
    if (this.id) {
      const numericId = Number(this.id);
      // For update, we only send the updateable fields
      const updateDto: any = {
        Name: raw.name,
        Type: raw.type,
        Operator: raw.operator
      };
      this.svc.update(numericId, updateDto).subscribe(() => {
        this.loading = false;
        this.successMessage = 'Vessel updated successfully.';
        // navigate back after short pause
        setTimeout(() => this.router.navigate(['/admin/vessels']), 700);
      }, (err) => {
        this.loading = false;
        console.error('Update vessel failed', err);
        if (err?.error) {
          if (Array.isArray(err.error)) {
            this.formError = err.error.join('; ');
          } else {
            this.formError = err.error?.message || JSON.stringify(err.error);
          }
        } else {
          this.formError = err.message || 'Update failed';
        }
      });
    } else {
      this.svc.create(dto).subscribe(() => {
        this.loading = false;
        this.successMessage = 'Vessel created successfully.';
        // navigate back after short pause
        setTimeout(() => this.router.navigate(['/admin/vessels']), 700);
      }, (err) => {
        this.loading = false;
        console.error('Create vessel failed', err);
        if (err?.error) {
          if (Array.isArray(err.error)) {
            this.formError = err.error.join('; ');
          } else {
            this.formError = err.error?.message || JSON.stringify(err.error);
          }
        } else {
          this.formError = err.message || 'Create failed';
        }
      });
    }
  }

  cancel(): void {
    this.router.navigate(['/admin/vessels']);
  }
}

