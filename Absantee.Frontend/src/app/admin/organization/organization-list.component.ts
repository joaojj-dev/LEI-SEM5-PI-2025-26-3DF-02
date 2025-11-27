import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { Organization } from './organization.model';
import { OrganizationService } from './organization.service';
import { AuthorizationService } from '../../auth/authorization.service';
import { FeedbackService } from '../../services/feedback.service';
import { OrganizationFormComponent } from './organization-form.component';
import { sortList, toggleSort, SortState } from '../shared/sort-helpers';

@Component({
  selector: 'app-organization-list',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule, OrganizationFormComponent],
  templateUrl: './organization-list.component.html',
  styleUrls: ['./organization-list.component.css']
})
export class OrganizationListComponent implements OnInit {
  items: Organization[] = [];
  filtered: Organization[] = [];
  search = '';
  loading = false;
  errorMessage = '';
  showCreatePanel = false;
  sortState: SortState<Organization> = { field: 'id', direction: 'asc' };

  constructor(
    private svc: OrganizationService,
    private authz: AuthorizationService,
    private feedback: FeedbackService,
    private router: Router
  ) {}

  ngOnInit(): void { this.load(); }

  get canManage(): boolean { return this.authz.hasPermission('manage_organizations') || this.authz.hasPermission('edit_all'); }

  load(): void {
    this.loading = true; this.errorMessage='';
    this.svc.list().subscribe({
      next: res => { this.items = res || []; this.applySearch(); this.loading=false; },
      // unify message so tests expecting Portuguese fallback pass
      error: err => { console.error('[OrganizationList] load error', err); this.errorMessage = 'Erro ao carregar organizações.'; this.loading=false; }
    });
  }

  applySearch(): void {
    const q = (this.search||'').toLowerCase();
    const base = !q ? [...this.items] : this.items.filter(o =>
      (o.legalName||'').toLowerCase().includes(q) ||
      (o.alternateName||'').toLowerCase().includes(q) ||
      (o.taxNumber||'').toLowerCase().includes(q)
    );
    this.filtered = sortList(base, this.sortState);
  }

  toggleCreate(): void {
    this.showCreatePanel = !this.showCreatePanel;
  }

  onCreateSaved(): void {
    this.showCreatePanel = false;
    this.load();
  }

  goEdit(id: number | undefined): void { if (id!=null) this.router.navigate([`/dashboard/organizations/${id}/edit`]); }

  delete(id: number | undefined): void {
    if (!this.canManage || id==null) return;
    if (!confirm('Eliminar organização?')) return;
    this.svc.delete(id).subscribe({
      next: () => { this.feedback.showSuccess('Organização eliminada'); this.load(); },
      error: err => { console.error('[OrganizationList] delete error', err); this.errorMessage = err?.error?.error || err?.message || 'Erro ao eliminar organização.'; }
    });
  }

  setSort(field: keyof Organization): void {
    this.sortState = toggleSort(this.sortState, field);
    this.applySearch();
  }
}
