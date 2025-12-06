import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { VesselService } from './vessel.service';
import { Vessel } from './vessel.model';
import { HasRoleDirective } from '../../auth/has-role.directive';
import { sortList, toggleSort, SortState } from '../shared/sort-helpers';

@Component({
  selector: 'app-vessel-list',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule, HasRoleDirective],
  templateUrl: './vessel-list.component.html',
  styleUrls: ['./vessel-list.component.css']
})
export class VesselListComponent implements OnInit {
  items: Vessel[] = [];
  loading = false;
  errorMessage = '';

  page = 0;
  pageSize = 20;
  total = 0;
  sortState: SortState<Vessel> = { field: 'id', direction: 'asc' };
  search = '';

  editingModel: Vessel | null = null;

  // Inline create panel state
  showCreatePanel = false;
  createModel: Partial<Vessel> = { imoNumber: '', name: '', type: '', operator: '' };
  createSubmitted = false;
  createLoading = false;
  createError: string | null = null;
  createSuccess: string | null = null;

  constructor(private svc: VesselService, private router: Router) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.errorMessage = '';
    this.svc.list(this.page * this.pageSize, this.pageSize, this.search).subscribe({
      next: (all) => {
        const sorted = sortList(all, this.sortState);
        this.total = sorted.length;
        const start = this.page * this.pageSize;
        this.items = sorted.slice(start, start + this.pageSize);
        this.loading = false;
      },
      error: (err) => {
        console.error('[VesselList] load error', err);
        if (!err || err.status === 0) {
          this.errorMessage = 'Erro ao conectar com o servidor. Verifique se a API está a correr.';
        } else if (err.status === 401) {
          this.errorMessage = '401 Unauthorized — por favor autentique-se.';
        } else if (err.status === 403) {
          this.errorMessage = '403 Forbidden — o utilizador não tem permissão.';
        } else if (err.status >= 500) {
          this.errorMessage = 'Erro no servidor ao obter vessels (500+).';
        } else {
          const msg = err.error?.message || err.message || JSON.stringify(err);
          this.errorMessage = `Erro ao carregar vessels: ${err.status} - ${msg}`;
        }
        this.loading = false;
      }
    });
  }

  onSearchChange(value: string): void {
    this.search = value || '';
    this.page = 0;
    this.load();
  }

  setSort(field: keyof Vessel): void {
    this.sortState = toggleSort(this.sortState, field);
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

  edit(item: Vessel): void {
    if (!item.id) return;
    this.editingModel = { ...item };
  }

  cancelEdit(): void {
    this.editingModel = null;
  }

  applyUpdate(): void {
    if (!this.editingModel || this.editingModel.id == null) return;
    const id = this.editingModel.id;
    const body = {
      imoNumber: this.editingModel.imoNumber,
      name: this.editingModel.name,
      type: this.editingModel.type,
      operator: this.editingModel.operator
    };
    this.svc.update(id, body).subscribe({
      next: () => {
        this.cancelEdit();
        this.load();
      },
      error: (err) => {
        console.error('Failed to update vessel', err);
        this.errorMessage = err?.error?.message || err?.message || 'Update failed';
      }
    });
  }

  delete(item: Vessel): void {
    if (item.id == null) return;
    const confirmed = confirm(`Delete vessel "${item.name}"?`);
    if (!confirmed) return;

    this.loading = true;
    this.svc.delete(item.id).subscribe({
      next: () => {
        this.loading = false;
        this.load();
      },
      error: (err) => {
        console.error('Failed to delete vessel', err);
        this.loading = false;
        this.errorMessage = err?.error?.message || err?.message || 'Delete failed';
      }
    });
  }

  toggleCreate(): void {
    this.showCreatePanel = !this.showCreatePanel;
    this.createError = null;
    this.createSuccess = null;
    this.createSubmitted = false;
  }

  create(): void {
    this.createSubmitted = true;
    this.createError = null;
    this.createSuccess = null;

    if (!this.createModel.imoNumber || !this.createModel.name || !this.createModel.type || !this.createModel.operator) {
      this.createError = 'Todos os campos são obrigatórios.';
      return;
    }

    const dto = {
      imoNumber: this.createModel.imoNumber,
      name: this.createModel.name,
      type: this.createModel.type,
      operator: this.createModel.operator
    };

    this.createLoading = true;
    this.svc.create(dto).subscribe({
      next: () => {
        this.createLoading = false;
        this.createSuccess = 'Vessel criado com sucesso.';
        this.showCreatePanel = false;
        this.createModel = { imoNumber: '', name: '', type: '', operator: '' };
        this.createSubmitted = false;
        this.load();
        setTimeout(() => (this.createSuccess = null), 1500);
      },
      error: (err) => {
        console.error('Create vessel failed', err);
        this.createLoading = false;
        this.createError = err?.error?.message || err?.message || 'Create failed';
      }
    });
  }
}
