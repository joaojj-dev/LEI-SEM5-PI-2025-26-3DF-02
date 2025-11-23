import { CommonModule } from '@angular/common';
import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { DockService } from './dock.service';
import { FeedbackService } from '../../services/feedback.service';
import { ValidationService } from '../../services/validation.service';

@Component({
  selector: 'app-dock-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './dock-form.component.html',
  styleUrls: ['./dock-form.component.css']
})
export class DockFormComponent implements OnInit {
  form!: FormGroup;

  id: number | null = null;
  @Input() idOverride?: number | null;
  @Input() initialModel?: any;
  @Output() saved = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();
  loading = false;
  formError: string | null = null;
  successMessage: string | null = null;

  constructor(
    private fb: FormBuilder,
    private svc: DockService,
    private route: ActivatedRoute,
    private router: Router,
    private feedback: FeedbackService,
    private validation: ValidationService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', Validators.required],
      location: ['', Validators.required],
      length: [null, [Validators.required, Validators.min(0.1)]],
      depth: [null, [Validators.required, Validators.min(0.1)]],
      maxDraft: [null, [Validators.required, Validators.min(0.1)]],
      allowedVesselTypeNamesCsv: ['', Validators.required]
    });

    if (this.idOverride != null) {
      this.id = this.idOverride;
    } else {
      const idParam = this.route.snapshot.paramMap.get('id');
      if (idParam) {
        this.id = Number(idParam);
      }
    }

    if (this.initialModel) {
      this.form.patchValue({
        name: this.initialModel.name,
        location: this.initialModel.location,
        length: this.initialModel.length,
        depth: this.initialModel.depth,
        maxDraft: this.initialModel.maxDraft,
        allowedVesselTypeNamesCsv: (this.initialModel.allowedVesselTypeNames || []).join(', ')
      });
    } else if (this.id != null) {
      this.load(this.id);
    }
  }

  private load(id: number): void {
    this.loading = true;
    this.svc.getById(id).subscribe({
      next: d => {
        this.form.patchValue({
          name: d.name,
          location: d.location,
          length: d.length,
          depth: d.depth,
          maxDraft: d.maxDraft,
          allowedVesselTypeNamesCsv: (d.allowedVesselTypeNames || []).join(', ')
        });
        this.loading = false;
      },
      error: err => {
        console.error('[DockForm] load error', err);
        this.formError = 'Failed to load dock.';
        this.feedback.showError(this.formError ?? 'Failed to load dock.');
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
    const allowedVesselTypeNames = (value.allowedVesselTypeNamesCsv || '')
      .split(',')
      .map((v: string) => v.trim())
      .filter((v: string) => !!v);

    const dto: any = {
      name: (value.name || '').trim(),
      location: (value.location || '').trim(),
      length: Number(value.length),
      depth: Number(value.depth),
      maxDraft: Number(value.maxDraft),
      allowedVesselTypeNames
    };

    this.loading = true;
    const req = this.id != null ? this.svc.update(this.id, dto) : this.svc.create(dto);
    req.subscribe({
      next: () => {
        this.loading = false;
        this.successMessage = this.id ? 'Dock atualizado' : 'Dock criado';
        this.feedback.showSuccess(this.successMessage ?? 'Operação concluída.');
        if (this.saved.observers && this.saved.observers.length) {
          this.saved.emit();
        } else {
          setTimeout(() => this.router.navigate(['/dashboard/docks']), 800);
        }
      },
      error: err => {
        console.error('[DockForm] save error', err);
        this.formError = err?.error?.error || err?.message || 'Erro ao gravar dock.';
        this.feedback.showError(this.formError ?? 'Erro ao gravar dock.');
        this.loading = false;
      }
    });
  }

  cancel(): void {
    if (this.cancelled.observers && this.cancelled.observers.length) {
      this.cancelled.emit();
    } else {
      this.router.navigate(['/dashboard/docks']);
    }
  }
}
