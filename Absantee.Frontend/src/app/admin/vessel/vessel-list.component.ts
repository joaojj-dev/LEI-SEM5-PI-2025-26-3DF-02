import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { VesselService } from './vessel.service';
import { Vessel } from './vessel.model';
import { FormsModule } from '@angular/forms';
import { FeedbackService } from '../../services/feedback.service';
import { sortList, toggleSort, SortState } from '../shared/sort-helpers';
import { HasRoleDirective } from '../../auth/has-role.directive';

@Component({
  selector: 'app-vessel-list',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule, HasRoleDirective],
  templateUrl: './vessel-list.component.html',
  styleUrls: ['./vessel-list.component.css']
})
export class VesselListComponent implements OnInit {
  items: Vessel[] = [];
  total = 0;
  loading = false;
  errorMessage: string = '';

  page = 0;
  pageSize = 20;
  search = '';
  sortState: SortState<Vessel> = { field: 'id', direction: 'asc' };

  editingModel: Vessel | null = null;

  // New properties for inline create panel
  showCreatePanel = false;
  createModel: Partial<Vessel> = {
    imoNumber: '',
    name: '',
    type: '',
    operator: ''
  };
  createLoading = false;
  createError: string | null = null;
  createSuccess: string | null = null;
  createSubmitted = false; // US 3.1.4: Track if form was submitted for validation

  constructor(
    private svc: VesselService,
    public router: Router,
    private feedbackService: FeedbackService
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.errorMessage = '';
    this.svc.list(this.page * this.pageSize, this.pageSize, this.search).subscribe(allItems => {
      console.log('[VesselList] received', allItems);
      // Backend returns an array (possibly filtered by search). Apply client-side sort + paging
      const sorted = sortList(allItems, this.sortState);
      this.total = sorted.length;
      const start = this.page * this.pageSize;
      this.items = sorted.slice(start, start + this.pageSize);
      this.loading = false;
    }, (err) => {
      console.error('[VesselList] list error', err);
      // Friendly error messages depending on status
      if (!err || err.status === 0) {
        this.errorMessage = 'Erro ao conectar com o servidor. Verifique se a API backend está a correr e o CORS (ver console).';
      } else if (err.status === 401) {
        this.errorMessage = 'Erro ao carregar vessels: 401 Unauthorized — por favor autentique-se (ver console para mais detalhes).';
      } else if (err.status === 403) {
        this.errorMessage = 'Erro ao carregar vessels: 403 Forbidden — o utilizador não tem permissão (ver console).';
      } else if (err.status === 404) {
        this.errorMessage = 'Erro: endpoint não encontrado (404). Verifique a configuração do backend.';
      } else if (err.status >= 500) {
        this.errorMessage = 'Erro no servidor ao obter vessels (500+). Ver detalhes no console.';
      } else {
        // fallback
        const msg = err.error?.message || err.message || JSON.stringify(err);
        this.errorMessage = `Erro ao carregar vessels: ${err.status} - ${msg}`;
      }
      this.loading = false;
    });
  }

  edit(item: Vessel): void {
    // Enter inline edit mode for this row: clone the item so user edits do not mutate list until saved
    const vesselAny = item as any;
    if (!vesselAny.id) return;
    this.editingModel = { ...item } as Vessel;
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

  setSort(field: keyof Vessel): void {
    this.sortState = toggleSort(this.sortState, field);
    this.page = 0;
    this.load();
  }

  // Inline edit handlers
  cancelEdit(): void {
    this.editingModel = null;
  }

  applyUpdate(): void {
    const editModel = this.editingModel as any;
    if (!this.editingModel || editModel.id == null) return;
    const id = editModel.id;

    const dtoBody: any = {
      Name: editModel.name,
      Type: editModel.type,
      Operator: editModel.operator
    };

    this.svc.update(id, dtoBody).subscribe(() => {
      console.log('[US 3.1.4 Vessel List] Vessel updated successfully');
      // US 3.1.4: Show success feedback
      this.feedbackService.showSuccess('Vessel updated successfully!');
      this.cancelEdit();
      this.load();
    }, err => {
      console.error('Failed to update vessel', err);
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

  // New methods for inline creation
  toggleCreate(): void {
    this.showCreatePanel = !this.showCreatePanel;
    this.createError = null;
    this.createSuccess = null;
    this.createSubmitted = false; // US 3.1.4: Reset validation state when toggling panel
  }

  create(): void {
    console.log('[US 3.1.4 Vessel List] create() called');
    this.createError = null;
    this.createSuccess = null;
    this.createSubmitted = true; // US 3.1.4: Mark form as submitted to show validation errors

    // US 3.1.4: Validate all fields
    const model = this.createModel as any;
    if (!model.imoNumber || model.imoNumber.trim() === '' ||
        !model.name || model.name.trim() === '' ||
        !model.type || model.type.trim() === '' ||
        !model.operator || model.operator.trim() === '') {
      this.createError = 'Please fix the errors in the form';
      // US 3.1.4: Show validation error feedback
      console.log('[US 3.1.4 Vessel List] Validation failed, showing error');
      this.feedbackService.showError('Please correct the validation errors in the form');
      return;
    }

    const dto: any = {
      ImoNumber: model.imoNumber,
      Name: model.name,
      Type: model.type,
      Operator: model.operator
    };

    console.log('[US 3.1.4 Vessel List] Creating vessel with data:', dto);
    this.createLoading = true;
    this.svc.create(dto).subscribe(_ => {
      console.log('[US 3.1.4 Vessel List] Vessel created successfully');
      this.createLoading = false;
      this.createSuccess = 'Vessel criado com sucesso.';
      // US 3.1.4: Show success feedback
      this.feedbackService.showSuccess('Vessel created successfully!');
      this.showCreatePanel = false;
      // reset form
      this.createModel = { imoNumber: '', name: '', type: '', operator: '' };
      this.createSubmitted = false; // US 3.1.4: Reset validation state after successful creation
      this.load();
      setTimeout(() => this.createSuccess = null, 2000);
    }, err => {
      console.log('[US 3.1.4 Vessel List] Create failed:', err);
      console.error('Create vessel failed', err);
      this.createLoading = false;
      // US 3.1.4: Error is already shown by ErrorInterceptor, but we keep the inline message too
      if (err?.error) {
        if (Array.isArray(err.error)) {
          this.createError = err.error.join('; ');
        } else {
          this.createError = err.error?.message || JSON.stringify(err.error);
        }
      } else {
        this.createError = err.message || 'Create failed';
      }
    });
  }

  delete(it: Vessel): void {
    if (it.id == null) return;
    const confirmed = confirm(`Delete vessel "${it.name}"?`);
    if (!confirmed) return;

    this.loading = true;
    this.errorMessage = '';
    this.svc.delete(it.id).subscribe(() => {
      this.loading = false;
      this.load();
    }, err => {
      console.error('Failed to delete vessel', err);
      this.loading = false;
      this.errorMessage = err?.error?.message || err?.error || 'Delete failed';
    });
  }
}
