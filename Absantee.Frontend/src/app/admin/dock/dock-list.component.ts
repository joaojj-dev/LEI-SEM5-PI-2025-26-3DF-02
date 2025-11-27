import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { DockDto, DockService } from './dock.service';
import { VesselTypeService } from '../vessel-type/vessel-type.service';
import { AuthorizationService } from '../../auth/authorization.service';
import { FeedbackService } from '../../services/feedback.service';
import { DockFormComponent } from './dock-form.component';
import { sortList, toggleSort, SortState } from '../shared/sort-helpers';

@Component({
  selector: 'app-dock-list',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule, DockFormComponent],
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
  sortState: SortState<DockDto> = { field: 'id', direction: 'asc' };

  showCreatePanel = false;
  editingDock: DockDto | null = null;
  allowedVesselTypesCsv = '';

  availableVesselTypes: string[] = [];

  constructor(
    private dockSvc: DockService,
    private vesselTypeSvc: VesselTypeService,
    private authz: AuthorizationService,
    private feedback: FeedbackService,
    private router: Router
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
    this.editingDock = null;
    this.allowedVesselTypesCsv = '';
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
      this.filteredDocks = sortList(this.docks, this.sortState);
      return;
    }
    const filtered = this.docks.filter(d =>
      String(d.name || '').toLowerCase().includes(q) ||
      String(d.location || '').toLowerCase().includes(q) ||
      (d.allowedVesselTypeNames || []).some(vt => vt.toLowerCase().includes(q))
    );
    this.filteredDocks = sortList(filtered, this.sortState);
  }

  toggleCreate(): void {
    this.showCreatePanel = !this.showCreatePanel;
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

  isEditing(dock: DockDto): boolean {
    return !!this.editingDock && this.editingDock.id === dock.id;
  }

  startEdit(dock: DockDto): void {
    if (!this.canManage) return;
    this.editingDock = { ...dock, allowedVesselTypeNames: [...(dock.allowedVesselTypeNames || [])] };
    this.allowedVesselTypesCsv = (this.editingDock.allowedVesselTypeNames || []).join(', ');
  }

  cancelEdit(): void {
    this.editingDock = null;
    this.allowedVesselTypesCsv = '';
  }

  applyUpdate(): void {
    if (!this.editingDock) return;
    const payload: any = {
      name: this.editingDock.name?.trim(),
      location: this.editingDock.location?.trim(),
      length: Number(this.editingDock.length),
      depth: Number(this.editingDock.depth),
      maxDraft: Number(this.editingDock.maxDraft),
      allowedVesselTypeNames: (this.allowedVesselTypesCsv || '')
        .split(',')
        .map(v => v.trim())
        .filter(v => !!v)
    };

    this.dockSvc.update(this.editingDock.id, payload).subscribe({
      next: () => {
        this.feedback.showSuccess('Dock atualizado');
        this.cancelEdit();
        this.load();
      },
      error: err => {
        console.error('[DockList] update error', err);
        this.feedback.showError('Erro ao atualizar dock');
      }
    });
  }

  onCreateSaved(): void {
    this.showCreatePanel = false;
    this.load();
  }

  parseCsv(value: string): string[] {
    return (value || '')
      .split(',')
      .map(v => v.trim())
      .filter(v => !!v);
  }

  setSort(field: keyof DockDto): void {
    this.sortState = toggleSort(this.sortState, field);
    this.applySearchFilter();
  }
}
