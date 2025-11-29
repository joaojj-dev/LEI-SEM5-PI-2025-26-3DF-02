import { CommonModule } from '@angular/common';
import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DockService } from '../dock/dock.service';
import { RepresentativeService } from '../representative/representative.service';
import { VesselService } from '../vessel/vessel.service';
import { FeedbackService } from '../../services/feedback.service';
import { ValidationService } from '../../services/validation.service';
import { VesselVisitNotificationService } from './vessel-visit-notification.service';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-vessel-visit-notification-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './vessel-visit-notification-form.component.html',
  styleUrls: ['./vessel-visit-notification-form.component.css']
})
export class VesselVisitNotificationFormComponent implements OnInit {
  // form will be created in ngOnInit
  form!: FormGroup;

  id: number | null = null;
  @Input() idOverride?: number | null;
  @Input() initialModel?: any;
  @Output() saved = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();
  loading = false;
  formError: string | null = null;
  successMessage: string | null = null;

  availableDocks: any[] = [];
  availableVessels: any[] = [];
  availableRepresentatives: any[] = [];

  constructor(
    private fb: FormBuilder,
    private svc: VesselVisitNotificationService,
    private dockSvc: DockService,
    private vesselSvc: VesselService,
    private repSvc: RepresentativeService,
    private route: ActivatedRoute,
    private router: Router,
    private feedback: FeedbackService,
    private validation: ValidationService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      vesselId: [null, Validators.required],
      representativeId: [null, Validators.required],
      preferredDockId: [null, Validators.required],
      estimatedArrival: ['', Validators.required],
      estimatedDeparture: ['', Validators.required],
      containersToUnload: this.fb.array([]),
      containersToLoad: this.fb.array([]),
      crewList: this.fb.array([])
    });

    this.loadOptions();
    const idParam = this.idOverride ?? this.route.snapshot.paramMap.get('id');
    if (idParam != null) {
      this.id = Number(idParam);
    }

    if (this.initialModel) {
      this.form.patchValue({
        vesselId: this.initialModel.vesselId,
        representativeId: this.initialModel.representativeId,
        preferredDockId: this.initialModel.preferredDockId,
        estimatedArrival: this.initialModel.estimatedArrival,
        estimatedDeparture: this.initialModel.estimatedDeparture
      });
      (this.initialModel.cargoManifest?.containersToUnload || []).forEach((c: any) => this.addContainer('unload', c));
      (this.initialModel.cargoManifest?.containersToLoad || []).forEach((c: any) => this.addContainer('load', c));
      (this.initialModel.crewList || []).forEach((c: any) => this.addCrew(c));
    } else if (this.id != null) {
      this.load(this.id);
    }
  }

  // Helpers to work with arrays as FormArray
  private getArray(name: string): FormArray {
    return this.form.get(name) as FormArray;
  }

  get unload(): FormArray {
    return this.getArray('containersToUnload');
  }
  get loadList(): FormArray {
    return this.getArray('containersToLoad');
  }
  get crew(): FormArray {
    return this.getArray('crewList');
  }

  private loadOptions(): void {
    this.dockSvc.getAll().subscribe({ next: d => this.availableDocks = d || [], error: err => console.warn(err) });
    this.vesselSvc.list(0, 200).subscribe({ next: v => this.availableVessels = v || [], error: err => console.warn(err) });
    this.repSvc.list().subscribe({ next: r => this.availableRepresentatives = r || [], error: err => console.warn(err) });
  }

  private load(id: number): void {
    this.loading = true;
    this.svc.getById(id).subscribe({
      next: n => {
        this.form.patchValue({
          vesselId: n.vesselId,
          representativeId: n.representativeId,
          preferredDockId: n.preferredDockId,
          estimatedArrival: n.estimatedArrival ? new Date(n.estimatedArrival).toISOString().slice(0, 16) : '',
          estimatedDeparture: n.estimatedDeparture ? new Date(n.estimatedDeparture).toISOString().slice(0, 16) : ''
        });
        (n.cargoManifest?.containersToUnload || []).forEach(c => this.addContainer('unload', c));
        (n.cargoManifest?.containersToLoad || []).forEach(c => this.addContainer('load', c));
        (n.crewList || []).forEach(c => this.addCrew(c));
        this.loading = false;
      },
      error: err => {
        console.error('[VVN Form] load error', err);
        this.formError = 'Falha a carregar notificacao.';
        this.feedback.showError(this.formError ?? 'Falha a carregar notificacao.');
        this.loading = false;
      }
    });
  }

  addContainer(list: 'unload' | 'load', data?: any): void {
    const group = this.fb.group({
      containerId: [data?.containerId || '', Validators.required],
      type: [data?.type || '', Validators.required],
      weightKg: [data?.weightKg || 0, [Validators.required, Validators.min(0)]],
      bay: [data?.bay || 0, Validators.required],
      row: [data?.row || 0, Validators.required],
      tier: [data?.tier || 0, Validators.required]
    });
    (list === 'unload' ? this.unload : this.loadList).push(group);
  }

  removeContainer(list: 'unload' | 'load', index: number): void {
    (list === 'unload' ? this.unload : this.loadList).removeAt(index);
  }

  addCrew(data?: any): void {
    const group = this.fb.group({
      name: [data?.name || '', Validators.required],
      citizenId: [data?.citizenId || '', Validators.required],
      nationality: [data?.nationality || '', Validators.required]
    });
    this.crew.push(group);
  }

  removeCrew(index: number): void {
    this.crew.removeAt(index);
  }

  save(): void {
    this.formError = null;
    this.successMessage = null;

    Object.values(this.form.controls).forEach(control => control.markAsTouched());
    if (!this.validation.validateForm(this.form)) {
      this.formError = 'Corrija os erros de validacao.';
      this.feedback.showError(this.formError ?? 'Corrija os erros de validacao.');
      return;
    }

    const v = this.form.getRawValue();
    const payload: any = {
      vesselId: Number(v.vesselId),
      representativeId: Number(v.representativeId),
      preferredDockId: Number(v.preferredDockId),
      estimatedArrival: new Date(v.estimatedArrival || '').toISOString(),
      estimatedDeparture: new Date(v.estimatedDeparture || '').toISOString(),
      cargoManifest: {
        containersToUnload: v.containersToUnload || [],
        containersToLoad: v.containersToLoad || []
      },
      crewList: v.crewList || []
    };

    this.loading = true;
    const req$ = this.id != null ? this.svc.update(this.id, payload) : this.svc.create(payload);
    req$.subscribe({
      next: () => {
        this.loading = false;
        this.successMessage = this.id ? 'Notification atualizada' : 'Notification criada';
        this.feedback.showSuccess(this.successMessage ?? 'Operação concluída.');
        if (this.saved.observers && this.saved.observers.length) {
          this.saved.emit();
        } else {
          setTimeout(() => this.router.navigate(['/dashboard/vessel-visit-notifications']), 800);
        }
      },
      error: (err: any) => {
        console.error('[VVN Form] save error', err);
        this.formError = err?.error?.error || err?.message || 'Erro ao gravar notification.';
        this.feedback.showError(this.formError ?? 'Erro ao gravar notification.');
        this.loading = false;
      }
    });
  }

  cancel(): void {
    if (this.cancelled.observers && this.cancelled.observers.length) {
      this.cancelled.emit();
    } else {
      this.router.navigate(['/dashboard/vessel-visit-notifications']);
    }
  }
}
