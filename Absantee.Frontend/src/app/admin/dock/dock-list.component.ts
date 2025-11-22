import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DockDto, DockService } from './dock.service';
import { VesselTypeService } from '../vessel-type/vessel-type.service';
import { AuthorizationService } from '../../auth/authorization.service';
import { FeedbackService } from '../../services/feedback.service';

@Component({
  selector: 'app-dock-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dock-list.component.html',
  styleUrls: ['./dock-list.component.css']
})
export class DockListComponent implements OnInit {
  docks: DockDto[] = [];
  filteredDocks: DockDto[] = [];
  loading = false;
  errorMessage = '';

  filter = {
    name: '',
    location: '',
    vesselTypeName: '',
    searchText: ''
  };

  showCreatePanel = false;
  createModel: Partial<DockDto> = {
    name: '',
    location: '',
    allowedVesselTypeNames: []
  };
  createSubmitted = false;
  createError = '';
  createSuccess = '';

  editingId: number | null = null;
  editModel: Partial<DockDto> = {};
  editError = '';

  availableVesselTypes: string[] = [];

  constructor(
    private dockSvc: DockService,
    private vesselTypeSvc: VesselTypeService,
    private authz: AuthorizationService,
    private feedback: FeedbackService
  ) {}

  ngOnInit(): void {
    this.loadVesselTypes();
    this.load();
  }

  get canManage(): boolean {
    return this.authz.hasPermission('manage_docks') || this.authz.hasPermission('edit_docks');
  }

  loadVesselTypes(): void {
    this.vesselTypeSvc.list(0, 200).subscribe({
      next: types => { this.availableVesselTypes = (types || []).map(t => t.name); },
      error: err => console.error('[DockList] Failed to load vessel types', err)
    });
  }

  load(): void {
    this.loading = true;
    this.errorMessage = '';

    this.dockSvc.list({
      name: this.filter.name,
      location: this.filter.location,
      vesselTypeName: this.filter.vesselTypeName
    }).subscribe({
      next: res => {
        this.docks = res || [];
        this.applySearchFilter();
        this.loading = false;
      },
      error: err => {
        console.error('[DockList] load error', err);
        this.errorMessage = err?.error?.error || err?.message || 'Erro ao carregar docks.';
        this.loading = false;
      }
    });
  }

  applySearchFilter(): void {
    const q = (this.filter.searchText || '').toLowerCase();
    if (!q) {
      this.filteredDocks = [...this.docks];
      return;
    }
    this.filteredDocks = this.docks.filter(d =>
      String(d.name || '').toLowerCase().includes(q) ||
      String(d.location || '').toLowerCase().includes(q) ||
      (d.allowedVesselTypeNames || []).some(vt => vt.toLowerCase().includes(q))
    );
  }

  toggleCreate(): void {
    this.showCreatePanel = !this.showCreatePanel;
    this.createSubmitted = false;
    this.createError = '';
    this.createSuccess = '';
    this.createModel = { name: '', location: '', allowedVesselTypeNames: [] };
  }

  toggleAllowedType(name: string, mode: 'create' | 'edit', checked: boolean): void {
    const target = mode === 'create' ? this.createModel : this.editModel;
    const list = target.allowedVesselTypeNames ? [...target.allowedVesselTypeNames] : [];
    if (checked) {
      if (!list.includes(name)) list.push(name);
    } else {
      const idx = list.indexOf(name);
      if (idx !== -1) list.splice(idx, 1);
    }
    target.allowedVesselTypeNames = list;
  }

  create(): void {
    this.createSubmitted = true;
    this.createError = '';
    this.createSuccess = '';

    const errors = this.validateDock(this.createModel);
    if (errors.length) {
      this.createError = errors.join(' ');
      return;
    }

    const dto = {
      name: (this.createModel.name || '').trim(),
      location: (this.createModel.location || '').trim(),
      length: Number(this.createModel.length),
      depth: Number(this.createModel.depth),
      maxDraft: Number(this.createModel.maxDraft),
      allowedVesselTypeNames: this.createModel.allowedVesselTypeNames || []
    };

    this.dockSvc.create(dto).subscribe({
      next: () => {
        this.feedback.showSuccess('Dock criado com sucesso');
        this.createSuccess = 'Dock criado com sucesso.';
        this.showCreatePanel = false;
        this.createSubmitted = false;
        this.load();
      },
      error: err => {
        console.error('[DockList] create error', err);
        this.createError = err?.error?.error || err?.message || 'Erro ao criar dock.';
      }
    });
  }

  startEdit(dock: DockDto): void {
    if (!this.canManage) return;
    this.editingId = dock.id;
    this.editModel = { ...dock, allowedVesselTypeNames: [...(dock.allowedVesselTypeNames || [])] };
    this.editError = '';
  }

  cancelEdit(): void {
    this.editingId = null;
    this.editModel = {};
    this.editError = '';
  }

  saveEdit(): void {
    if (this.editingId == null) return;
    const errors = this.validateDock(this.editModel);
    if (errors.length) {
      this.editError = errors.join(' ');
      return;
    }

    const dto = {
      name: (this.editModel.name || '').trim(),
      location: (this.editModel.location || '').trim(),
      length: Number(this.editModel.length),
      depth: Number(this.editModel.depth),
      maxDraft: Number(this.editModel.maxDraft),
      allowedVesselTypeNames: this.editModel.allowedVesselTypeNames || []
    };

    this.dockSvc.update(this.editingId, dto).subscribe({
      next: () => {
        this.feedback.showSuccess('Dock atualizado');
        this.cancelEdit();
        this.load();
      },
      error: err => {
        console.error('[DockList] update error', err);
        this.editError = err?.error?.error || err?.message || 'Erro ao atualizar dock.';
      }
    });
  }

  deleteDock(id: number): void {
    if (!this.canManage) return;
    const confirmed = confirm('Tem a certeza que pretende eliminar este dock?');
    if (!confirmed) return;

    this.dockSvc.delete(id).subscribe({
      next: () => {
        this.feedback.showSuccess('Dock removido');
        this.load();
      },
      error: err => {
        console.error('[DockList] delete error', err);
        this.errorMessage = err?.error?.error || err?.message || 'Erro ao eliminar dock.';
      }
    });
  }

  private validateDock(model: Partial<DockDto>): string[] {
    const errors: string[] = [];
    if (!model.name || !model.name.trim()) errors.push('Nome is required.');
    if (!model.location || !model.location.trim()) errors.push('Location is required.');
    if (model.length == null || Number(model.length) <= 0) errors.push('Length must be > 0.');
    if (model.depth == null || Number(model.depth) <= 0) errors.push('Depth must be > 0.');
    if (model.maxDraft == null || Number(model.maxDraft) <= 0) errors.push('Max Draft must be > 0.');
    if (!model.allowedVesselTypeNames || model.allowedVesselTypeNames.length === 0) {
      errors.push('Select at least one allowed vessel type.');
    }
    return errors;
  }
}
