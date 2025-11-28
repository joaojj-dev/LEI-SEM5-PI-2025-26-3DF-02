import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { PhysicalResourceService } from './physical-resource.service';
import { PhysicalResource } from './physical-resource.model';
import { FormsModule } from '@angular/forms';
import { FeedbackService } from '../../services/feedback.service';
import { PhysicalResourceFormComponent } from './physical-resource-form.component';
import { environment } from '../../../environments/environment';
import { sortList, toggleSort, SortState } from '../shared/sort-helpers';
import { HasRoleDirective } from '../../auth/has-role.directive';

@Component({
  selector: 'app-physical-resource-list',
  standalone: true,
  imports: [CommonModule, FormsModule, PhysicalResourceFormComponent, TranslateModule, HasRoleDirective],
  templateUrl: './physical-resource-list.component.html',
  styleUrls: ['./physical-resource-list.component.css']
})
export class PhysicalResourceListComponent implements OnInit {
  items: PhysicalResource[] = [];
  loading = false;
  errorMessage = '';
  sortState: SortState<PhysicalResource> = { field: 'id', direction: 'asc' };

  searchCode = '';
  searchDescription = '';
  searchKind = '';
  searchStatus = '';

  editingModel: PhysicalResource | null = null;
  editingQualificationIds: number[] = [];

  // Lookup data
  qualifications: Array<{ id: number; code: string; name: string }> = [];
  availableKinds: string[] = [];

  showCreatePanel = false;
  createModel: Partial<PhysicalResource> = {
    code: '',
    description: '',
    kind: '',
    operationalCapacityValue: 0,
    operationalCapacityUnit: '',
    assignedArea: undefined,
    status: 'Active',
    setupTimeMinutes: 0
  };
  createQualificationsCsv: string = '';
  selectedQualificationIds: number[] = [];
  createLoading = false;
  createError: string | null = null;
  createSuccess: string | null = null;

  createValidationErrors: string[] = [];
  codeExists = false;
  codeCheckInFlight = false;
  createSubmitted = false;

  editingValidationErrors: string[] = [];

  actionInProgress: Set<string> = new Set<string>();

  private getStatusNormalized(item: PhysicalResource | null | undefined): string {
    const s = item && item.status ? String(item.status) : '';
    return s.toLowerCase().trim();
  }

  isActive(item: PhysicalResource | null | undefined): boolean {
    const s = this.getStatusNormalized(item);
    return s === 'active' || s === 'available';
  }

  isMaintenance(item: PhysicalResource | null | undefined): boolean {
    const s = this.getStatusNormalized(item);
    return s.includes('maintenance'); // matches 'maintenance' and 'under maintenance'
  }

  isInactive(item: PhysicalResource | null | undefined): boolean {
    const s = this.getStatusNormalized(item);
    return s === 'inactive' || s === 'unavailable';
  }

  constructor(
    private svc: PhysicalResourceService,
    private feedbackService: FeedbackService
  ) {}

  // Helper methods for template validation
  isInvalidNumber(value: any): boolean {
    return value === undefined || value === null || isNaN(Number(value));
  }

  ngOnInit(): void {
    console.log('[PhysicalResourceList] ngOnInit');
    this.loadQualifications();
    this.loadResourceKinds();
    this.load();
  }

  private loadQualifications(): void {
    // Reuse simple fetch style as used in Staff components
    fetch(`${environment.apiUrl}/qualifications`)
      .then(r => r.json())
      .then((data: any[]) => {
        this.qualifications = (data || []).map(d => ({
          id: d.id ?? d.Id,
          code: String(d.code ?? d.Code ?? ''),
          name: String(d.name ?? d.Name ?? '')
        }));
      })
      .catch(err => console.error('[PhysicalResourceList] Failed to load qualifications', err));
  }

  private loadResourceKinds(): void {
    fetch(`${environment.apiUrl}/physicalresource/kinds`)
      .then(r => r.json())
      .then((data: string[]) => {
        this.availableKinds = data || [];
        console.log('[PhysicalResourceList] Loaded resource kinds:', this.availableKinds);
      })
      .catch(err => {
        console.error('[PhysicalResourceList] Failed to load resource kinds', err);
        // Fallback to default kinds if backend fails
        this.availableKinds = ['FixedCrane', 'MobileCrane', 'Truck', 'Forklift', 'ReachStacker', 'StraddleCarrier', 'OtherEquipment'];
      });
  }

  load(): void {
    this.loading = true;
    this.errorMessage = '';
    console.log('[PhysicalResourceList] load() called');

    const filters: any = {};
    if (this.searchCode) filters.code = this.searchCode;
    if (this.searchDescription) filters.description = this.searchDescription;
    if (this.searchKind) filters.kind = this.searchKind;
    if (this.searchStatus) filters.status = this.searchStatus;

    this.svc.list(Object.keys(filters).length ? filters : undefined).subscribe({
      next: (res) => {
        console.log('[PhysicalResourceList] received data:', res);
        if (!Array.isArray(res)) {
          this.errorMessage = 'Unexpected response from server — see console for details';
          this.items = [];
          this.loading = false;
          return;
        }
        // Keep a predictable order with user-selected sort
        this.items = sortList(res, this.sortState);
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        const status = err?.status;
        this.errorMessage = `Erro ao carregar physical resources${status ? `: ${status}` : ''} — ver console`;
        console.error('[PhysicalResourceList] Load error', err);
      }
    });
  }

  toggleCreate(): void {
    this.showCreatePanel = !this.showCreatePanel;
    this.createError = null;
    this.createSuccess = null;
    if (this.showCreatePanel) {
      this.resetCreate();
    }
  }

  delete(it: PhysicalResource): void {
    if (it.id == null) return;
    const confirmed = confirm(`Delete physical resource "${it.code || it.id}"?`);
    if (!confirmed) return;

    this.loading = true;
    this.errorMessage = '';
    this.svc.delete(it.id).subscribe(() => {
      this.loading = false;
      this.load();
    }, err => {
      this.loading = false;
      this.errorMessage = err?.error?.message || err?.error || 'Delete failed';
    });
  }

  // validation: require all fields (as requested)
  private validateCreate(): string[] {
    const errors: string[] = [];
    const m = this.createModel as any;

    if (!m.code || !String(m.code).trim()) errors.push('Code is required.');
    if (!m.description || !String(m.description).trim()) errors.push('Description is required.');
    if (!m.kind || !String(m.kind).trim()) errors.push('Kind is required.');

    // operationalCapacityValue must be a number
    if (m.operationalCapacityValue === undefined || m.operationalCapacityValue === null || isNaN(Number(m.operationalCapacityValue))) {
      errors.push('Operational capacity value is required and must be a number.');
    }

    if (!m.operationalCapacityUnit || !String(m.operationalCapacityUnit).trim()) errors.push('Operational capacity unit is required.');
    if (!m.assignedArea || !String(m.assignedArea).trim()) errors.push('Assigned area is required.');
    if (!m.status || !String(m.status).trim()) errors.push('Status is required.');

    // setup time must be a number (can be zero)
    if (m.setupTimeMinutes === undefined || m.setupTimeMinutes === null || isNaN(Number(m.setupTimeMinutes))) {
      errors.push('Setup time (minutes) is required and must be an integer.');
    }

    // qualifications: selectedQualificationIds must be set and must exist in loaded qualifications
    const sel = this.selectedQualificationIds || [];
    if (!sel.length) {
      errors.push('At least one qualification must be selected.');
    } else {
      const validIds = (this.qualifications || []).map(q => q.id);
      const invalid = sel.filter(id => !validIds.includes(id));
      if (invalid.length) errors.push(`Invalid qualification IDs selected: ${invalid.join(', ')}.`);
    }

    return errors;
  }

  onCreateModelChange(): void {
    // recompute validation errors
    this.createValidationErrors = this.validateCreate();
  }

  // check if code already exists (backend) — called on blur
  checkCodeExists(): void {
    const code = (this.createModel.code ?? '').toString().trim();
    if (!code) {
      this.codeExists = false;
      return;
    }
    this.codeCheckInFlight = true;
    fetch(`${environment.apiUrl}/physicalresource/code/${encodeURIComponent(code)}`)
      .then(r => {
        this.codeCheckInFlight = false;
        if (r.status === 200) {
          // exists
          this.codeExists = true;
          this.createValidationErrors = this.validateCreate();
        } else if (r.status === 404) {
          this.codeExists = false;
        } else {
          // other status: treat as not existing but log
          this.codeExists = false;
          console.warn('[PhysicalResourceList] unexpected response from code check', r.status);
        }
      })
      .catch(err => {
        this.codeCheckInFlight = false;
        console.error('[PhysicalResourceList] Failed to check code existence', err);
        // do not block create if check fails; backend will report later
        this.codeExists = false;
      });
  }

  onCreate(): void {
    console.log('[US 3.1.4 Physical Resource List] onCreate() called');
    this.createError = null;
    this.createSuccess = null;
    this.createSubmitted = true;

    // US 3.1.4: Recompute validation and block if needed
    this.createValidationErrors = this.validateCreate();
    if (this.createValidationErrors.length) {
      this.createError = this.createValidationErrors.join(' ');
      // US 3.1.4: Show validation error feedback
      console.log('[US 3.1.4 Physical Resource List] Validation failed:', this.createValidationErrors);
      this.feedbackService.showError('Please correct the validation errors in the form');
      return;
    }

    if (this.codeExists) {
      this.createError = 'A resource with that code already exists.';
      // US 3.1.4: Show error feedback
      this.feedbackService.showError('A resource with that code already exists');
      return;
    }

    // Use selected IDs from multi-select
    const qualIds = (this.selectedQualificationIds || []).filter(n => !isNaN(n));

    this.createLoading = true;
    const dto = {
      Code: this.createModel.code,
      Description: this.createModel.description,
      Kind: this.createModel.kind || 'OtherEquipment',
      OperationalCapacityValue: Number(this.createModel.operationalCapacityValue) || 0,
      OperationalCapacityUnit: this.createModel.operationalCapacityUnit,
      AssignedArea: this.createModel.assignedArea ?? null,
      Status: this.createModel.status ?? null,
      SetupTimeMinutes: this.createModel.setupTimeMinutes ?? null,
      QualificationRequirements: qualIds.length ? qualIds : null
    };

    console.log('[US 3.1.4 Physical Resource List] Creating with dto:', dto);

    this.svc.create(dto).subscribe({
      next: (_) => {
        console.log('[US 3.1.4 Physical Resource List] Physical resource created successfully');
        this.createLoading = false;
        this.createSuccess = 'Physical resource created successfully.';
        // US 3.1.4: Show success feedback
        this.feedbackService.showSuccess('Physical resource created successfully!');
        this.showCreatePanel = false;
        this.resetCreate();
        this.load();
        setTimeout(() => this.createSuccess = null, 2000);
      },
      error: (err) => {
        console.log('[US 3.1.4 Physical Resource List] Create failed:', err);
        this.createLoading = false;
        const serverErr = err?.error;
        this.createError = typeof serverErr === 'string' ? serverErr : (serverErr ? JSON.stringify(serverErr) : err?.message || 'Create failed');
        // US 3.1.4: Error is already shown by ErrorInterceptor, but we keep the inline message too
        console.error('[PhysicalResourceList] Create error', err);
      }
    });
  }

  resetCreate(): void {
    this.createModel = {
      code: '',
      description: '',
      kind: this.availableKinds?.[0] || 'OtherEquipment',
      operationalCapacityValue: 0,
      operationalCapacityUnit: '',
      assignedArea: '',
      status: 'Active',
      setupTimeMinutes: 0
    };
    this.createQualificationsCsv = '';
    this.selectedQualificationIds = [];
    this.createValidationErrors = [];
    this.codeExists = false;
    this.createSubmitted = false;
  }

  onQualificationToggle(id: number, event: any): void {
    const checked = event.target.checked;
    if (checked) {
      if (!this.selectedQualificationIds.includes(id)) {
        this.selectedQualificationIds.push(id);
      }
    } else {
      const index = this.selectedQualificationIds.indexOf(id);
      if (index > -1) {
        this.selectedQualificationIds.splice(index, 1);
      }
    }
    // revalidate
    this.createValidationErrors = this.validateCreate();
  }

  isQualificationSelected(id: number): boolean {
    return this.selectedQualificationIds.includes(id);
  }

  edit(item: PhysicalResource): void {
    if (!item.id && typeof item.id !== 'number') return;
    console.log('[PhysicalResourceList] edit item:', item);

    this.svc.get(Number(item.id)).subscribe({
      next: (full) => {
        console.log('[PhysicalResourceList] loaded full item:', full);
        this.editingModel = { ...full };
        this.editingQualificationIds = this.resolveQualificationIdsFromModel(this.editingModel);
        this.editingValidationErrors = this.validateEditingModel();
      },
      error: () => {
        this.editingModel = { ...item };
        this.editingQualificationIds = this.resolveQualificationIdsFromModel(this.editingModel);
        this.editingValidationErrors = this.validateEditingModel();
      }
    });
  }

  cancelEdit(): void {
    this.editingModel = null;
    this.editingQualificationIds = [];
    this.editingValidationErrors = [];
  }

  validateEditingModel(): string[] {
    const errors: string[] = [];
    const m = this.editingModel as any;
    if (!m) return errors;
    if (!m.description || !String(m.description).trim()) errors.push('Description is required.');
    if (!m.kind || !String(m.kind).trim()) errors.push('Kind is required.');
    if (m.operationalCapacityValue === undefined || m.operationalCapacityValue === null || isNaN(Number(m.operationalCapacityValue))) {
      errors.push('Operational capacity value is required and must be a number.');
    }
    if (!m.operationalCapacityUnit || !String(m.operationalCapacityUnit).trim()) errors.push('Operational capacity unit is required.');
    // setup time required
    if (m.setupTimeMinutes === undefined || m.setupTimeMinutes === null || isNaN(Number(m.setupTimeMinutes))) {
      errors.push('Setup time (minutes) is required and must be an integer.');
    }
    return errors;
  }

  applyUpdate(): void {
    if (!this.editingModel || !this.editingModel.code) return;

    this.editingValidationErrors = this.validateEditingModel();
    if (this.editingValidationErrors.length) {
      this.errorMessage = this.editingValidationErrors.join(' ');
      return;
    }

    const code = this.editingModel.code;
    const qualificationIds = this.editingQualificationIds.filter(n => !isNaN(n));
    const dto: any = {
      Code: this.editingModel.code,
      Description: this.editingModel.description,
      Kind: this.editingModel.kind,
      OperationalCapacityValue: this.editingModel.operationalCapacityValue,
      OperationalCapacityUnit: this.editingModel.operationalCapacityUnit,
      AssignedArea: this.editingModel.assignedArea,
      Status: this.editingModel.status,
      SetupTimeMinutes: this.editingModel.setupTimeMinutes,
      QualificationRequirements: qualificationIds
    };

    console.log('[PhysicalResourceList] applyUpdate code=', code, 'dto=', dto);

    this.svc.update(code, dto).subscribe({
      next: () => {
        console.log('[US 3.1.4 Physical Resource List] Physical resource updated successfully');
        // US 3.1.4: Show success feedback
        this.feedbackService.showSuccess('Physical resource updated successfully!');
        this.load();
        this.editingModel = null;
        this.editingQualificationIds = [];
        this.createSuccess = 'Updated successfully.';
        setTimeout(() => this.createSuccess = null, 2000);
      },
      error: (err) => {
        const serverErr = err?.error;
        this.errorMessage = typeof serverErr === 'string' ? serverErr : (serverErr ? JSON.stringify(serverErr) : err?.message || 'Update failed');
        console.error('[PhysicalResourceList] Update error', err);
      }
    });
  }

  // Handler for embedded form saved event
  onCreateSaved(): void {
    this.showCreatePanel = false;
    this.load();
    this.createError = null;
    this.createSuccess = null;
  }

  onDeactivate(item: PhysicalResource): void {
    const code = item.code;
    if (!code) return;
    if (!confirm(`Deactivate resource ${code}?`)) return;
    this.actionInProgress.add(code);
    this.svc.deactivate(code).subscribe({ next: () => { this.actionInProgress.delete(code); this.load(); }, error: (err) => { this.actionInProgress.delete(code); console.error('Deactivate failed', err); } });
  }

  onReactivate(item: PhysicalResource): void {
    const code = item.code;
    if (!code) return;
    if (!confirm(`Reactivate resource ${code}?`)) return;
    this.actionInProgress.add(code);
    this.svc.reactivate(code).subscribe({ next: () => { this.actionInProgress.delete(code); this.load(); }, error: (err) => { this.actionInProgress.delete(code); console.error('Reactivate failed', err); } });
  }

  onSetMaintenance(item: PhysicalResource): void {
    const code = item.code;
    if (!code) return;
    if (!confirm(`Set resource ${code} to Maintenance?`)) return;
    this.actionInProgress.add(code);
    this.svc.setMaintenance(code).subscribe({ next: () => { this.actionInProgress.delete(code); this.load(); }, error: (err) => { this.actionInProgress.delete(code); console.error('Set maintenance failed', err); } });
  }

  onEditQualificationToggle(id: number, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    const idx = this.editingQualificationIds.indexOf(id);
    if (checked && idx === -1) {
      this.editingQualificationIds.push(id);
    } else if (!checked && idx !== -1) {
      this.editingQualificationIds.splice(idx, 1);
    }
  }

  isQualificationSelectedEdit(id: number): boolean {
    return this.editingQualificationIds.includes(id);
  }

  displayQualificationNames(it: PhysicalResource): string {
    const raw = (it as any)?.qualificationRequirements;
    if (!Array.isArray(raw) || !raw.length) return 'None';
    const names = raw.map((q: any) => {
      if (typeof q === 'number') {
        return this.qualifications.find(x => x.id === q)?.name || String(q);
      }
      const asNumber = Number(q);
      if (!isNaN(asNumber)) {
        return this.qualifications.find(x => x.id === asNumber)?.name || String(q);
      }
      // string name fallback
      return String(q);
    });
    return names.join(', ');
  }

  private resolveQualificationIdsFromModel(model: PhysicalResource | null): number[] {
    if (!model) return [];
    const raw = (model as any).qualificationRequirements;
    if (!Array.isArray(raw)) return [];
    const ids: number[] = [];
    for (const r of raw) {
      if (typeof r === 'number' && !isNaN(r)) {
        ids.push(r);
      } else if (typeof r === 'string') {
        const asNum = Number(r);
        if (!isNaN(asNum)) {
          ids.push(asNum);
          continue;
        }
        const match = this.qualifications.find(q => q.name === r || q.code === r);
        if (match) ids.push(match.id);
      }
    }
    return Array.from(new Set(ids));
  }

  setSort(field: keyof PhysicalResource): void {
    this.sortState = toggleSort(this.sortState, field);
    this.items = sortList(this.items, this.sortState);
  }
}
