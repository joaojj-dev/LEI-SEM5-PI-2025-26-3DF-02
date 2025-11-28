import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { RepresentativeService } from './representative.service';
import { Representative } from './representative.model';
import { FormsModule } from '@angular/forms';
import { RepresentativeFormComponent } from './representative-form.component';
import { sortList, toggleSort, SortState } from '../shared/sort-helpers';
import { HasRoleDirective } from '../../auth/has-role.directive';

@Component({
  selector: 'app-representative-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RepresentativeFormComponent, TranslateModule, HasRoleDirective],
  templateUrl: './representative-list.component.html',
  styleUrls: ['./representative-list.component.css']
})
export class RepresentativeListComponent implements OnInit {
  items: Representative[] = [];
  loading = false;
  errorMessage = '';
  search = '';
  editingModel: Representative | null = null;
  // Create form model shown in the right-side panel
  sortState: SortState<Representative> = { field: 'id', direction: 'asc' };
  createModel: Partial<Representative> = {
    name: '',
    citizenId: '',
    nationality: '',
    email: '',
    phone: '',
    organizationId: undefined,
    isActive: true
  };
  createLoading = false;
  createError: string | null = null;
  createSuccess: string | null = null;
  showCreatePanel = false;

  deactivatingIds: Set<number> = new Set<number>();

  constructor(private svc: RepresentativeService) {}

  ngOnInit(): void {
    this.load();
  }

  // Handler for embedded form saved event
  onCreateSaved(): void {
    this.showCreatePanel = false;
    this.load();
    this.createError = null;
    this.createSuccess = null;
  }

  load(): void {
    this.loading = true;
    this.errorMessage = '';
    console.log('[RepresentativeList] loading, search=', this.search);
    this.svc.list(this.search).subscribe(res => {
      console.log('[RepresentativeList] received', res);
      if (!Array.isArray(res)) {
        console.error('[RepresentativeList] expected array but got', res);
        this.errorMessage = 'Unexpected response from server';
        this.items = [];
        this.loading = false;
        return;
      }
      this.items = sortList(res, this.sortState);
      this.loading = false;
    }, err => {
      this.loading = false;
      this.errorMessage = 'Failed to load representatives';
      console.error(err);
    });
  }

  edit(item: Representative): void { if (!item.id) return; this.editingModel = { ...item }; }
  cancelEdit(): void { this.editingModel = null; }
  applyUpdate(): void {
    if (!this.editingModel || this.editingModel.id == null) return;
    const id = this.editingModel.id;
    const { id: _ignore, ...rest } = this.editingModel as any;
    const dto = {
      Name: rest.name,
      CitizenId: rest.citizenId,
      Nationality: rest.nationality,
      Email: rest.email,
      Phone: rest.phone,
      OrganizationId: rest.organizationId,
      IsActive: rest.isActive ?? true
    };
    this.svc.update(id, dto).subscribe(() => { this.cancelEdit(); this.load(); }, err => { this.errorMessage = 'Update failed'; console.error(err); });
  }

  // Create new representative from right panel form
  create(): void {
    this.createError = null;
    this.createSuccess = null;
    // simple validation
    if (!this.createModel.name || !this.createModel.organizationId) {
      this.createError = 'Name and OrganizationId are required.';
      return;
    }
    const dto = {
      Name: this.createModel.name,
      CitizenId: this.createModel.citizenId || '',
      Nationality: this.createModel.nationality || '',
      Email: this.createModel.email || '',
      Phone: this.createModel.phone || '',
      OrganizationId: Number(this.createModel.organizationId),
      IsActive: !!this.createModel.isActive
    };
    this.createLoading = true;
    this.svc.create(dto).subscribe(_res => {
      this.createLoading = false;
      this.createSuccess = 'Representative created successfully.';
      // close panel after create
      this.showCreatePanel = false;
      // clear form
      this.createModel = { name: '', citizenId: '', nationality: '', email: '', phone: '', organizationId: undefined, isActive: true };
      // refresh list
      this.load();
      setTimeout(() => this.createSuccess = null, 2000);
    }, err => {
      console.error('Create failed', err);
      this.createLoading = false;
      this.createError = err?.error || err.message || 'Create failed';
    });
  }

  toggleCreate(): void {
    this.showCreatePanel = !this.showCreatePanel;
    // clear messages when toggling
    this.createError = null;
    this.createSuccess = null;
  }

  deactivate(item: Representative): void {
    // guard against missing id (use == null to allow id=0 if ever present)
    if (item.id == null) return;
    const id = item.id;
    const yes = confirm(`Deactivate representative ${item.name || id}?`);
    if (!yes) return;
    this.deactivatingIds.add(id);
    this.svc.deactivate(id).subscribe(() => {
      // on success, refresh the list
      this.deactivatingIds.delete(id);
      this.load();
    }, err => {
      console.error('Deactivate failed', err);
      this.deactivatingIds.delete(id);
      this.errorMessage = 'Failed to deactivate representative';
    });
  }

  delete(item: Representative): void {
    if (item.id == null) return;
    const yes = confirm(`Delete representative ${item.name || item.id}?`);
    if (!yes) return;

    this.loading = true;
    this.errorMessage = '';

    this.svc.delete(item.id).subscribe(() => {
      this.loading = false;
      this.load();
    }, err => {
      this.loading = false;
      this.errorMessage = err?.error?.message || err?.error || 'Failed to delete representative';
    });
  }

  setSort(field: keyof Representative): void {
    this.sortState = toggleSort(this.sortState, field);
    this.items = sortList(this.items, this.sortState);
  }
}
