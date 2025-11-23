import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { DockDto, DockService } from './dock.service';
import { VesselTypeService } from '../vessel-type/vessel-type.service';
import { AuthorizationService } from '../../auth/authorization.service';
import { FeedbackService } from '../../services/feedback.service';

@Component({
  selector: 'app-dock-list',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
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

  goCreate(): void {
    this.router.navigate(['/dashboard/docks/new']);
  }

  goEdit(id: number): void {
    this.router.navigate(['/dashboard/docks', id, 'edit']);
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

}
