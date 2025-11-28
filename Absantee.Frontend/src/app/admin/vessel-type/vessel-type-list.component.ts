import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { VesselTypeService } from './vessel-type.service';
import { VesselType } from './vessel-type.model';
import { FormsModule } from '@angular/forms';
import { VesselTypeFormComponent } from './vessel-type-form.component';
import { sortList, toggleSort, SortState } from '../shared/sort-helpers';
import { HasRoleDirective } from '../../auth/has-role.directive';

@Component({
  selector: 'app-vessel-type-list',
  standalone: true,
  imports: [CommonModule, FormsModule, VesselTypeFormComponent, TranslateModule, HasRoleDirective],
  templateUrl: './vessel-type-list.component.html',
  styleUrls: ['./vessel-type-list.component.css']
})
export class VesselTypeListComponent implements OnInit {
  items: VesselType[] = [];
  total = 0;
  loading = false;
  errorMessage: string = '';

  page = 0;
  pageSize = 20;
  search = '';
  sortState: SortState<VesselType> = { field: 'id', direction: 'asc' };

  editingModel: VesselType | null = null;

  // New properties for inline create panel (mirrors Representative pattern)
  showCreatePanel = false;
  createModel: Partial<VesselType> = {
    name: '',
    description: '',
    capacity: undefined,
    maxNumberOfRows: undefined,
    maxNumberOfBays: undefined,
    maxNumberOfTiers: undefined,
    size: undefined,
    minDockLength: undefined,
    maxSTSNumber: undefined,
    volumeOfContainers: undefined,
    maxTEUCapacity: undefined
  };
  createLoading = false;
  createError: string | null = null;
  createSuccess: string | null = null;

  constructor(private svc: VesselTypeService, public router: Router) {}

  ngOnInit(): void {
    this.load();
  }

  // Handler when embedded form emits saved
  onCreateSaved(): void {
    // Close panel and reload list
    this.showCreatePanel = false;
    this.load();
    // clear any messages
    this.createSuccess = null;
    this.createError = null;
  }

  load(): void {
    this.loading = true;
    this.errorMessage = '';
    this.svc.list(this.page * this.pageSize, this.pageSize, this.search).subscribe(allItems => {
      console.log('[VesselTypeList] received', allItems);
      // Backend returns an array (possibly filtered by search). Apply client-side sort + paging
      const sorted = sortList(allItems, this.sortState);
      this.total = sorted.length;
      const start = this.page * this.pageSize;
      this.items = sorted.slice(start, start + this.pageSize);
      this.loading = false;
    }, (err) => {
      console.error('[VesselTypeList] list error', err);
      // Friendly error messages depending on status
      if (!err || err.status === 0) {
        this.errorMessage = 'Erro ao conectar com o servidor. Verifique se a API backend está a correr e o CORS (ver console).';
      } else if (err.status === 401) {
        this.errorMessage = 'Erro ao carregar vessel types: 401 Unauthorized — por favor autentique-se (ver console para mais detalhes).';
      } else if (err.status === 403) {
        this.errorMessage = 'Erro ao carregar vessel types: 403 Forbidden — o utilizador não tem permissão (ver console).';
      } else if (err.status === 404) {
        this.errorMessage = 'Erro: endpoint não encontrado (404). Verifique a configuração do backend.';
      } else if (err.status >= 500) {
        this.errorMessage = 'Erro no servidor ao obter vessel types (500+). Ver detalhes no console.';
      } else {
        // fallback
        const msg = err.error?.message || err.message || JSON.stringify(err);
        this.errorMessage = `Erro ao carregar vessel types: ${err.status} - ${msg}`;
      }
      this.loading = false;
    });
  }

  setSort(field: keyof VesselType): void {
    this.sortState = toggleSort(this.sortState, field);
    this.page = 0;
    this.load();
  }

  edit(item: VesselType): void {
    // Enter inline edit mode for this row: clone the item so user edits do not mutate list until saved
    if (!item.id) return;
    this.editingModel = { ...item } as VesselType;
  }

  onSearchChange(value: string): void {
    this.search = value;
    this.page = 0;
    this.load();
  }

  get totalPages(): number {
    return Math.ceil(this.total / this.pageSize) || 1;
  }

  prevPage(): void {
    if (this.page === 0) return;
    this.page = Math.max(0, this.page - 1);
    this.load();
  }

  nextPage(): void {
    if ((this.page + 1) * this.pageSize >= this.total) return;
    this.page = this.page + 1;
    this.load();
  }

  // Inline edit handlers
  cancelEdit(): void {
    this.editingModel = null;
  }

  applyUpdate(): void {
    if (!this.editingModel || this.editingModel.id == null) return;
    const id = this.editingModel.id;
    const { id: _ignoreId, ...rest } = this.editingModel as any;
    const round2 = (v: any) => v == null || v === '' ? undefined : Number(Number(v).toFixed(2));

    const dtoBody: any = {
      Name: rest.name,
      Description: rest.description,
      Capacity: rest.capacity != null ? Number(rest.capacity) : undefined,
      MaxNumberOfRows: rest.maxNumberOfRows != null ? Number(rest.maxNumberOfRows) : undefined,
      MaxNumberOfBays: rest.maxNumberOfBays != null ? Number(rest.maxNumberOfBays) : undefined,
      MaxNumberOfTiers: rest.maxNumberOfTiers != null ? Number(rest.maxNumberOfTiers) : undefined,
      Size: round2(rest.size),
      MinDockLength: round2(rest.minDockLength),
      MaxSTSNumber: rest.maxSTSNumber != null ? Number(rest.maxSTSNumber) : undefined,
      VolumeOfContainers: round2(rest.volumeOfContainers),
      MaxTEUCapacity: rest.maxTEUCapacity != null ? Number(rest.maxTEUCapacity) : undefined
    };

    this.svc.update(id, dtoBody).subscribe(() => {
      this.cancelEdit();
      this.load();
    }, err => {
      console.error('Failed to update vessel type', err);
      // Parse backend error shapes
      if (err?.error) {
        if (Array.isArray(err.error.Errors)) {
          this.errorMessage = 'Validation: ' + err.error.Errors.join('; ');
        } else if (err.error.Error) {
          this.errorMessage = err.error.Error;
        } else if (err.error.ModelState) {
          // ASP.NET may return model state dictionary
          const msgs: string[] = [];
          for (const k in err.error.ModelState) {
            msgs.push(...err.error.ModelState[k]);
          }
          this.errorMessage = 'Validation: ' + msgs.join('; ');
        } else {
          this.errorMessage = (err.error?.message || JSON.stringify(err.error)) as string;
        }
      } else {
        this.errorMessage = err.message || 'Unknown error';
      }
    });
  }

  toggleCreate(): void {
    this.showCreatePanel = !this.showCreatePanel;
    this.createError = null;
    this.createSuccess = null;
  }

  create(): void {
    this.createError = null;
    this.createSuccess = null;

    // Validate ALL fields are required
    if (!this.createModel.name || this.createModel.name.trim() === '' ||
        !this.createModel.description || this.createModel.description.trim() === '' ||
        this.createModel.capacity == null ||
        this.createModel.maxNumberOfRows == null ||
        this.createModel.maxNumberOfBays == null ||
        this.createModel.maxNumberOfTiers == null ||
        this.createModel.size == null ||
        this.createModel.minDockLength == null ||
        this.createModel.maxSTSNumber == null ||
        this.createModel.volumeOfContainers == null ||
        this.createModel.maxTEUCapacity == null) {
      this.createError = 'All fields are required.';
      return;
    }

    const round2 = (v: any) => v == null || v === '' ? 0 : Number(Number(v).toFixed(2));

    const dto: any = {
      Name: this.createModel.name,
      Description: this.createModel.description,
      Capacity: Number(this.createModel.capacity),
      MaxNumberOfRows: Number(this.createModel.maxNumberOfRows),
      MaxNumberOfBays: Number(this.createModel.maxNumberOfBays),
      MaxNumberOfTiers: Number(this.createModel.maxNumberOfTiers),
      Size: round2(this.createModel.size),
      MinDockLength: round2(this.createModel.minDockLength),
      MaxSTSNumber: Number(this.createModel.maxSTSNumber),
      VolumeOfContainers: round2(this.createModel.volumeOfContainers),
      MaxTEUCapacity: Number(this.createModel.maxTEUCapacity)
    };

    this.createLoading = true;
    this.svc.create(dto).subscribe(_ => {
      this.createLoading = false;
      this.createSuccess = 'Vessel type criado com sucesso.';
      this.showCreatePanel = false;
      this.createModel = {
        name: '',
        description: '',
        capacity: undefined,
        maxNumberOfRows: undefined,
        maxNumberOfBays: undefined,
        maxNumberOfTiers: undefined,
        size: undefined,
        minDockLength: undefined,
        maxSTSNumber: undefined,
        volumeOfContainers: undefined,
        maxTEUCapacity: undefined
      };
      this.load();
      setTimeout(() => this.createSuccess = null, 2000);
    }, err => {
      console.error('Create vessel type failed', err);
      this.createLoading = false;
      this.createError = err?.error || err.message || 'Create failed';
    });
  }

  delete(it: VesselType): void {
    if (it.id == null) return;
    const confirmed = confirm(`Delete vessel type "${it.name}"?`);
    if (!confirmed) return;

    this.loading = true;
    this.errorMessage = '';
    this.svc.delete(it.id).subscribe(() => {
      this.loading = false;
      this.load();
    }, err => {
      console.error('Failed to delete vessel type', err);
      this.loading = false;
      this.errorMessage = err?.error?.message || err?.error || 'Delete failed';
    });
  }
}
