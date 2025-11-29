import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StorageAreaService } from './storage-area.service';
import { DockService } from '../dock/dock.service';
import { StorageArea } from './storage-area.model';
import { FormsModule } from '@angular/forms';
import { FeedbackService } from '../../services/feedback.service';
import { environment } from '../../../environments/environment';
import { sortList, toggleSort, SortState } from '../shared/sort-helpers';
import { HasRoleDirective } from '../../auth/has-role.directive';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-storage-area-list',
  standalone: true,
  imports: [CommonModule, FormsModule, HasRoleDirective, TranslateModule],
  templateUrl: './storage-area-list.component.html',
  styleUrls: ['./storage-area-list.component.css']
})
export class StorageAreaListComponent implements OnInit {
  // UI: mobile filter toggle
  showFilters = false;
  items: StorageArea[] = [];
  loading = false;
  errorMessage = '';
  search = '';
  editingModel: StorageArea | null = null;
  sortState: SortState<StorageArea> = { field: 'id', direction: 'asc' };

  createModel: Partial<StorageArea> = {
    name: '',
    type: 'Warehouse',
    location: '',
    maxCapacity: 0,
    currentOccupancy: 0,
    servedDocks: [],
    distancesToDocks: {},
    complementaryInfo: ''
  };

  createId = '';
  servedDocksInput = '';
  distancesInput = '';

  // ✅ NOVO: campos para edição
  editServedDocksInput = '';
  editDistancesInput = '';

  createLoading = false;
  createError: string | null = null;
  createSuccess: string | null = null;
  showCreatePanel = false;
  createSubmitted = false;

  availableDocks: number[] = [];

  // Helper methods to access global functions in template
  isNaN = isNaN;
  Number = Number;

  constructor(
    private svc: StorageAreaService,
    private dockSvc: DockService,
    private feedbackService: FeedbackService
  ) {}

  ngOnInit(): void {
    this.load();
    this.loadDocks();
  }

  loadDocks(): void {
    this.dockSvc.getAll().subscribe(docks => {
      this.availableDocks = docks.map(d => d.id);
      console.log('[StorageAreaList] Available docks:', this.availableDocks);
    }, err => {
      console.error('[StorageAreaList] Failed to load docks', err);
    });
  }

  load(): void {
    this.loading = true;
    this.errorMessage = '';
    this.svc.list(this.search).subscribe(res => {
      if (!Array.isArray(res)) {
        console.error('[StorageAreaList] expected array but got', res);
        this.errorMessage = 'Unexpected response from server';
        this.items = [];
        this.loading = false;
        return;
      }
      this.items = sortList(res, this.sortState);
      this.loading = false;
    }, err => {
      this.loading = false;
      this.errorMessage = 'Failed to load storage areas';
      console.error(err);
    });
  }

  setSort(field: keyof StorageArea): void {
    this.sortState = toggleSort(this.sortState, field);
    this.items = sortList(this.items, this.sortState);
  }

  create(): void {
    this.createError = null;
    this.createSuccess = null;
    this.createSubmitted = true;

    // US 3.1.4: Validate required fields
    if (!this.createId || isNaN(Number(this.createId))) {
      this.createError = 'ID is required and must be a number.';
      this.feedbackService.showError('ID is required and must be a number');
      return;
    }
    if (!this.createModel.name || !this.createModel.name.trim()) {
      this.createError = 'Name is required.';
      this.feedbackService.showError('Name is required');
      return;
    }
    if (!this.createModel.type) {
      this.createError = 'Type is required.';
      this.feedbackService.showError('Type is required');
      return;
    }
    if (!this.createModel.location || !this.createModel.location.trim()) {
      this.createError = 'Location is required.';
      this.feedbackService.showError('Location is required');
      return;
    }
    if (this.createModel.maxCapacity == null || this.createModel.maxCapacity < 0) {
      this.createError = 'Max Capacity must be >= 0.';
      return;
    }
    if (this.createModel.currentOccupancy == null || this.createModel.currentOccupancy < 0) {
      this.createError = 'Current Occupancy must be >= 0.';
      return;
    }

    const servedDocks = this.servedDocksInput
      .split(',')
      .map(s => s.trim())
      .filter(s => s !== '' && !isNaN(Number(s)))
      .map(s => Number(s));

    if (servedDocks.length === 0) {
      this.createError = 'At least one Served Dock is required (format: 1,2,3)';
      return;
    }

    const invalidDocks = servedDocks.filter(id => !this.availableDocks.includes(id));
    if (invalidDocks.length > 0) {
      this.createError = `Invalid dock IDs: ${invalidDocks.join(', ')}. Please verify the dock numbers.`;
      return;
    }

    const distancesArr = this.distancesInput
      .split(/[;|]/)
      .map(s => s.trim())
      .filter(s => s !== '' && !isNaN(Number(s)))
      .map(s => Number(s));

    // ✅ Validar distâncias negativas
    if (distancesArr.some(d => d < 0)) {
      this.createError = 'Distances cannot be negative.';
      return;
    }

    if (distancesArr.length !== servedDocks.length) {
      this.createError = `Number of distances (${distancesArr.length}) must match number of docks (${servedDocks.length})`;
      return;
    }

    const distancesToDocks: { [key: string]: number } = {};
    servedDocks.forEach((dockId, idx) => {
      distancesToDocks[`Dock ${dockId}`] = distancesArr[idx];
    });

    const dto: any = {
      Id: Number(this.createId),
      Name: this.createModel.name.trim(),
      Type: this.createModel.type,
      Location: this.createModel.location.trim(),
      MaxCapacity: Number(this.createModel.maxCapacity),
      CurrentOccupancy: Number(this.createModel.currentOccupancy),
      ServedDocks: servedDocks,
      DistancesToDocks: distancesToDocks,
      ComplementaryInfo: this.createModel.complementaryInfo?.trim() || ''
    };

    this.createLoading = true;
    this.svc.create(dto).subscribe(() => {
      this.createLoading = false;
      this.createSuccess = 'Storage area created successfully.';
      // US 3.1.4: Show success feedback
      this.feedbackService.showSuccess('Storage area created successfully!');
      this.resetForm();
      this.load();
      setTimeout(() => this.createSuccess = null, 2000);
    }, err => {
      this.createLoading = false;
      this.createError = err?.error || err?.message || 'Create failed';
    });
  }

  resetForm(): void {
    this.createModel = {
      name: '',
      type: 'Warehouse',
      location: '',
      maxCapacity: 0,
      currentOccupancy: 0,
      servedDocks: [],
      distancesToDocks: {},
      complementaryInfo: ''
    };
    this.createId = '';
    this.servedDocksInput = '';
    this.distancesInput = '';
    this.createSubmitted = false;
    this.showCreatePanel = false;
  }

  // ✅ NOVO: preencher inputs de edição
  edit(item: StorageArea): void {
    if (!item.id) return;
    this.editingModel = { ...item };

    // Preencher campos auxiliares
    this.editServedDocksInput = item.servedDocks?.join(',') || '';

    // Extrair distâncias do objeto DistancesToDocks
    if (item.distancesToDocks && item.servedDocks) {
      const distances = item.servedDocks.map(dockId =>
        item.distancesToDocks?.[`Dock ${dockId}`] ?? 0
      );
      this.editDistancesInput = distances.join(';');
    } else {
      this.editDistancesInput = '';
    }
  }

  cancelEdit(): void {
    this.editingModel = null;
    this.editServedDocksInput = '';
    this.editDistancesInput = '';
  }

  applyUpdate(): void {
    if (!this.editingModel || this.editingModel.id == null) return;

    const id = this.editingModel.id;

    // Validações básicas
    if (!this.editingModel.name || !this.editingModel.name.trim()) {
      this.errorMessage = 'Name is required.';
      return;
    }
    if (this.editingModel.maxCapacity == null || this.editingModel.maxCapacity < 0) {
      this.errorMessage = 'Max Capacity must be >= 0.';
      return;
    }
    if (this.editingModel.currentOccupancy == null || this.editingModel.currentOccupancy < 0) {
      this.errorMessage = 'Current Occupancy must be >= 0.';
      return;
    }

    // Served docks
    const servedDocks = this.editServedDocksInput
      .split(',')
      .map(s => s.trim())
      .filter(s => s !== '' && !isNaN(Number(s)))
      .map(s => Number(s));

    if (servedDocks.length === 0) {
      this.errorMessage = 'At least one Served Dock is required.';
      return;
    }
    const invalidDocks = servedDocks.filter(d => !this.availableDocks.includes(d));
    if (invalidDocks.length > 0) {
      this.errorMessage = `Invalid dock IDs: ${invalidDocks.join(', ')}`;
      return;
    }

    // Distâncias
    const distancesArr = this.editDistancesInput
      .split(/[;|]/)
      .map(s => s.trim())
      .filter(s => s !== '' && !isNaN(Number(s)))
      .map(s => Number(s));

    if (distancesArr.some(d => d < 0)) {
      this.errorMessage = 'Distances cannot be negative.';
      return;
    }
    if (distancesArr.length !== servedDocks.length) {
      this.errorMessage = `Number of distances (${distancesArr.length}) must match number of docks (${servedDocks.length})`;
      return;
    }

    // Mapa DistancesToDocks
    const distancesToDocks: { [key: string]: number } = {};
    servedDocks.forEach((dockId, idx) => {
      distancesToDocks[`Dock ${dockId}`] = distancesArr[idx];
    });

    // ✅ Enviar Id no body igual ao da URL
    const dto = {
      Id: id,
      Name: this.editingModel.name.trim(),
      Type: this.editingModel.type,
      Location: this.editingModel.location?.trim() || '',
      MaxCapacity: Number(this.editingModel.maxCapacity),
      CurrentOccupancy: Number(this.editingModel.currentOccupancy),
      ServedDocks: servedDocks,
      DistancesToDocks: distancesToDocks,
      ComplementaryInfo: this.editingModel.complementaryInfo?.trim() || ''
    };

    console.log('[applyUpdate] PUT', `${environment.apiUrl}/StorageArea/${id}`, dto);

    this.svc.update(id, dto).subscribe(() => {
      console.log('[US 3.1.4 Storage Area List] Storage area updated successfully');
      // US 3.1.4: Show success feedback
      this.feedbackService.showSuccess('Storage area updated successfully!');
      this.cancelEdit();
      this.load();
      this.errorMessage = '';
    }, err => {
      console.error('[applyUpdate] Error:', err);
      this.errorMessage = err?.error?.message || err?.error || 'Update failed';
    });
  }

  deleteItem(item: StorageArea): void {
    if (!item.id || !confirm(`Delete storage area "${item.name}"?`)) return;
    this.svc.delete(item.id).subscribe(() => {
      this.load();
    }, err => {
      this.errorMessage = 'Delete failed';
      console.error(err);
    });
  }

  toggleCreate(): void {
    this.showCreatePanel = !this.showCreatePanel;
    this.createError = null;
    this.createSuccess = null;
    if (!this.showCreatePanel) this.resetForm();
  }

  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  clearFilters(): void {
    this.search = '';
    this.load();
    this.showFilters = false;
  }

  getDistancesDisplay(item: StorageArea): string {
    if (!item.distancesToDocks || !item.servedDocks) return 'N/A';
    return item.servedDocks
      .map(dockId => `Dock ${dockId}: ${item.distancesToDocks?.[`Dock ${dockId}`] ?? '?'}`)
      .join(', ');
  }
}
