import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PhysicalResourceService } from './physical-resource.service';
import { PhysicalResource } from './physical-resource.model';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-physical-resource-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './physical-resource-list.component.html',
  styleUrls: ['./physical-resource-list.component.css']
})
export class PhysicalResourceListComponent implements OnInit {
  items: PhysicalResource[] = [];
  loading = false;
  errorMessage = '';

  searchCode = '';
  searchDescription = '';
  searchKind = '';
  searchStatus = '';

  editingModel: PhysicalResource | null = null;
  // temp model for inline editing of qualifications
  editingQualificationsCsv: string = '';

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
    status: undefined,
    setupTimeMinutes: undefined
  };
  createQualificationsCsv: string = '';
  selectedQualificationIds: number[] = [];
  createLoading = false;
  createError: string | null = null;
  createSuccess: string | null = null;

  constructor(private svc: PhysicalResourceService) {}

  ngOnInit(): void {
    console.log('[PhysicalResourceList] ngOnInit');
    this.loadQualifications();
    this.loadResourceKinds();
    this.load();
  }

  private loadQualifications(): void {
    // Reuse simple fetch style as used in Staff components
    fetch('http://localhost:5005/api/qualifications')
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
    fetch('http://localhost:5005/api/physicalresource/kinds')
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
        this.items = res;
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

  onCreate(): void {
    this.createError = null;
    this.createSuccess = null;

    if (!this.createModel.code || !this.createModel.description) {
      this.createError = 'Code and Description are required.';
      return;
    }

    // Use selected IDs from multi-select
    const qualIds = (this.selectedQualificationIds || []).filter(n => !isNaN(n));

    this.createLoading = true;
    const dto = {
      Code: this.createModel.code,
      Description: this.createModel.description,
      Kind: this.createModel.kind || 'OtherEquipment',
      OperationalCapacityValue: this.createModel.operationalCapacityValue || 0,
      OperationalCapacityUnit: this.createModel.operationalCapacityUnit || 'units',
      AssignedArea: this.createModel.assignedArea ?? null,
      Status: this.createModel.status ?? null,
      SetupTimeMinutes: this.createModel.setupTimeMinutes ?? null,
      QualificationRequirements: qualIds.length ? qualIds : null
    };

    console.log('[PhysicalResourceList] onCreate dto:', dto);

    this.svc.create(dto).subscribe({
      next: (_) => {
        this.createLoading = false;
        this.createSuccess = 'Physical resource created successfully.';
        this.showCreatePanel = false;
        this.resetCreate();
        this.load();
        setTimeout(() => this.createSuccess = null, 2000);
      },
      error: (err) => {
        this.createLoading = false;
        const serverErr = err?.error;
        this.createError = typeof serverErr === 'string' ? serverErr : (serverErr ? JSON.stringify(serverErr) : err?.message || 'Create failed');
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
      assignedArea: undefined,
      status: undefined,
      setupTimeMinutes: undefined
    };
    this.createQualificationsCsv = '';
    this.selectedQualificationIds = [];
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
        const names = this.editingModel?.qualificationRequirements || [];
        this.editingQualificationsCsv = Array.isArray(names) ? names.join(', ') : '';
      },
      error: () => {
        this.editingModel = { ...item };
        const names = this.editingModel?.qualificationRequirements || [];
        this.editingQualificationsCsv = Array.isArray(names) ? names.join(', ') : '';
      }
    });
  }

  cancelEdit(): void {
    this.editingModel = null;
    this.editingQualificationsCsv = '';
  }

  applyUpdate(): void {
    if (!this.editingModel || !this.editingModel.code) return;

    const code = this.editingModel.code;
    // parse CSV qualifications into array of trimmed names
    const quals = (this.editingQualificationsCsv || '')
      .split(',')
      .map(s => s.trim())
      .filter(s => !!s);
    const dto: any = {
      Code: this.editingModel.code,
      Description: this.editingModel.description,
      Kind: this.editingModel.kind,
      OperationalCapacityValue: this.editingModel.operationalCapacityValue,
      OperationalCapacityUnit: this.editingModel.operationalCapacityUnit,
      AssignedArea: this.editingModel.assignedArea,
      Status: this.editingModel.status,
      SetupTimeMinutes: this.editingModel.setupTimeMinutes,
      QualificationRequirements: quals
    };

    console.log('[PhysicalResourceList] applyUpdate code=', code, 'dto=', dto);

    this.svc.update(code, dto).subscribe({
      next: () => {
        this.load();
        this.editingModel = null;
        this.editingQualificationsCsv = '';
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
}
