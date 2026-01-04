import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { DockDto, DockService } from '../dock/dock.service';
import { VesselService } from '../vessel/vessel.service';
import { RepresentativeService } from '../representative/representative.service';
import { AuthorizationService } from '../../auth/authorization.service';
import { FeedbackService } from '../../services/feedback.service';
import { SortState, sortList, toggleSort } from '../shared/sort-helpers';
import {
  ContainerDto,
  CrewMemberDto,
  VesselVisitNotification,
  VesselVisitNotificationService
} from './vessel-visit-notification.service';
import { VesselVisitNotificationFormComponent } from './vessel-visit-notification-form.component';

@Component({
  selector: 'app-vessel-visit-notification',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule, VesselVisitNotificationFormComponent],
  templateUrl: './vessel-visit-notification.component.html',
  styleUrls: ['./vessel-visit-notification.component.css']
})
export class VesselVisitNotificationComponent implements OnInit {
  notifications: VesselVisitNotification[] = [];
  filteredNotifications: VesselVisitNotification[] = [];
  statusOptions = ['Pending', 'Approved', 'Rejected', 'InProgress', 'Withdrawn'];

  filterStatus = 'all';
  filterVesselId: number | null = null;
  filterRepresentativeId: number | null = null;
  filterOrganizationId: number | null = null;
  searchText = '';

  loading = false;
  errorMessage = '';
  actionError = '';

  showCreate = false;

  editingId: number | null = null;
  editModel: any = {};
  editError = '';

  actionOfficerId: number | null = null;
  actionReason = '';
  // Pending delete state (used to show inline delete confirm instead of browser confirm())
  pendingDeleteId: number | null = null;
  // Pending per-row action state (used to show inline confirm form)
  pendingActionId: number | null = null;
  pendingActionType: 'approve' | 'reject' | null = null;
  pendingOfficerId: number | null = null;
  pendingReason = '';

  availableDocks: DockDto[] = [];
  availableVessels: any[] = [];
  availableRepresentatives: any[] = [];
  sortState: SortState<VesselVisitNotification> = { field: 'id', direction: 'asc' };

  constructor(
    private svc: VesselVisitNotificationService,
    private dockSvc: DockService,
    private vesselSvc: VesselService,
    private repSvc: RepresentativeService,
    private authz: AuthorizationService,
    private feedback: FeedbackService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadOptions();
    this.loadNotifications();
  }

  get canCreate(): boolean {
    return this.authz.hasPermission('create_notifications');
  }

  get canApprove(): boolean {
    return this.authz.hasPermission('approve_notifications');
  }

  get canDelete(): boolean {
    return this.canCreate || this.canApprove;
  }

  goEdit(id: number): void {
    this.router.navigate(['/dashboard/vessel-visit-notifications', id, 'edit']);
  }

  toggleCreate(): void {
    this.showCreate = !this.showCreate;
  }

  loadOptions(): void {
    this.dockSvc.getAll().subscribe({ next: d => this.availableDocks = d || [], error: err => console.warn('[VVN] docks load failed', err) });
    this.vesselSvc.list(0, 200).subscribe({ next: v => this.availableVessels = v || [], error: err => console.warn('[VVN] vessels load failed', err) });
    this.repSvc.list().subscribe({ next: reps => this.availableRepresentatives = reps || [], error: err => console.warn('[VVN] reps load failed', err) });
  }

  loadNotifications(): void {
    this.loading = true;
    this.errorMessage = '';
    let obs;
    if (this.filterStatus && this.filterStatus !== 'all') {
      obs = this.svc.getByStatus(this.filterStatus);
    } else if (this.filterVesselId) {
      obs = this.svc.getByVesselId(this.filterVesselId);
    } else if (this.filterRepresentativeId) {
      obs = this.svc.getByRepresentativeId(this.filterRepresentativeId);
    } else if (this.filterOrganizationId) {
      obs = this.svc.getByOrganizationId(this.filterOrganizationId);
    } else {
      obs = this.svc.getAll();
    }

    obs.subscribe({
      next: res => {
        this.notifications = res || [];
        this.applySearch();
        this.loading = false;
      },
      error: err => {
        console.error('[VVN] load error', err);
        this.errorMessage = err?.error?.error || err?.message || 'Erro ao carregar Vessel Visit Notifications';
        this.loading = false;
      }
    });
  }

  applySearch(): void {
    const q = (this.searchText || '').toLowerCase();
    if (!q) {
      this.filteredNotifications = sortList([...this.notifications], this.sortState);
      return;
    }
    const filtered = this.notifications.filter(n =>
      String(n.vesselName || n.vesselId || '').toLowerCase().includes(q) ||
      String(n.status || '').toLowerCase().includes(q) ||
      String(n.representativeId || '').toLowerCase().includes(q)
    );
    this.filteredNotifications = sortList(filtered, this.sortState);
  }

  startEdit(item: VesselVisitNotification): void {
    this.editingId = item.id;
    this.editError = '';
    this.editModel = {
      vesselId: item.vesselId,
      representativeId: item.representativeId,
      preferredDockId: item.preferredDockId,
      estimatedArrival: item.estimatedArrival ? new Date(item.estimatedArrival).toISOString().slice(0, 16) : '',
      estimatedDeparture: item.estimatedDeparture ? new Date(item.estimatedDeparture).toISOString().slice(0, 16) : '',
      cargoManifest: {
        containersToUnload: [...(item.cargoManifest?.containersToUnload || [])],
        containersToLoad: [...(item.cargoManifest?.containersToLoad || [])]
      },
      crewList: [...(item.crewList || [])]
    };
  }

  cancelEdit(): void {
    this.editingId = null;
    this.editModel = {};
  }

  saveEdit(): void {
    if (this.editingId == null) return;
    const errors = this.validateNotification(this.editModel);
    if (errors.length) {
      this.editError = errors.join(' ');
      return;
    }

    const payload = this.toPayload(this.editModel);
    this.svc.update(this.editingId, payload).subscribe({
      next: () => {
        this.feedback.showSuccess('Notificacao atualizada');
        this.cancelEdit();
        this.loadNotifications();
      },
      error: err => {
        console.error('[VVN] update error', err);
        this.editError = err?.error?.error || err?.message || 'Erro ao atualizar notificacao.';
      }
    });
  }

  addEditContainer(list: 'containersToUnload' | 'containersToLoad'): void {
    if (!this.editModel.cargoManifest) {
      this.editModel.cargoManifest = { containersToUnload: [], containersToLoad: [] };
    }
    this.editModel.cargoManifest[list].push({ containerId: '', type: '', weightKg: 0, bay: 0, row: 0, tier: 0 });
  }

  removeEditContainer(list: 'containersToUnload' | 'containersToLoad', idx: number): void {
    this.editModel.cargoManifest[list].splice(idx, 1);
  }

  addEditCrew(): void {
    if (!this.editModel.crewList) this.editModel.crewList = [];
    this.editModel.crewList.push({ name: '', citizenId: '', nationality: '' });
  }

  removeEditCrew(idx: number): void {
    this.editModel.crewList.splice(idx, 1);
  }

  deleteNotification(item: VesselVisitNotification): void {
    if (!this.canDelete) return;
    // show inline confirmation UI instead of native confirm
    this.actionError = '';
    this.pendingDeleteId = item.id;
  }

  confirmDelete(item: VesselVisitNotification): void {
    if (!this.canDelete || this.pendingDeleteId !== item.id) return;
    this.svc.delete(item.id).subscribe({
      next: (res) => {
        const deletedCount = res?.deletedOperationPlans ?? 0;
        const message = res?.message || (deletedCount > 0
          ? `Notificacao eliminada. Foram eliminados ${deletedCount} operation plan(s) associados a esta VVN.`
          : 'Notificacao eliminada');
        this.feedback.showSuccess(message);
        this.pendingDeleteId = null;
        this.loadNotifications();
      },
      error: err => {
        console.error('[VVN] delete error', err);
        this.actionError = err?.error?.error || err?.message || 'Erro ao eliminar notificacao.';
        // keep pending state so user can retry or cancel
      }
    });
  }

  cancelDelete(): void {
    this.pendingDeleteId = null;
  }

  // Start a pending approve/reject action for a specific notification. This shows inline inputs.
  startPendingAction(action: 'approve' | 'reject', item: VesselVisitNotification): void {
    if (!this.canModerate(item)) return;
    this.actionError = '';
    this.pendingActionId = item.id;
    this.pendingActionType = action;
    // prefill from global if present
    this.pendingOfficerId = this.actionOfficerId || null;
    this.pendingReason = this.actionReason || '';
  }

  cancelPendingAction(): void {
    this.pendingActionId = null;
    this.pendingActionType = null;
    this.pendingOfficerId = null;
    this.pendingReason = '';
  }

  confirmPendingAction(item: VesselVisitNotification): void {
    this.actionError = '';
    if (!this.pendingActionType || this.pendingActionId !== item.id) return;
    if (!this.pendingOfficerId || this.pendingOfficerId <= 0) {
      this.actionError = 'Indique o OfficerId para aprovar ou rejeitar.';
      return;
    }
    if (this.pendingActionType === 'reject' && !this.pendingReason.trim()) {
      this.actionError = 'Indique a razao da rejeicao.';
      return;
    }

    let obs;
    if (this.pendingActionType === 'approve') {
      obs = this.svc.approve(item.id, Number(this.pendingOfficerId));
    } else {
      obs = this.svc.reject(item.id, Number(this.pendingOfficerId), this.pendingReason);
    }

    obs?.subscribe({
      next: () => {
        this.feedback.showSuccess('Estado atualizado');
        // update global action fields as well
        this.actionOfficerId = this.pendingOfficerId;
        this.actionReason = this.pendingReason;
        this.cancelPendingAction();
        this.loadNotifications();
      },
      error: err => {
        console.error('[VVN] action error', err);
        this.actionError = err?.error?.error || err?.message || 'Erro ao atualizar estado.';
      }
    });
  }

  // doAction kept for non-moderation actions (submit/withdraw/resume)
  doAction(action: 'submit' | 'withdraw' | 'resume' | 'approve' | 'reject', item: VesselVisitNotification): void {
    this.actionError = '';
    if (action === 'approve' || action === 'reject') {
      // open inline form instead of directly performing the action
      this.startPendingAction(action, item);
      return;
    }

    let obs;
    switch (action) {
      case 'submit': obs = this.svc.submit(item.id); break;
      case 'withdraw': obs = this.svc.withdraw(item.id); break;
      case 'resume': obs = this.svc.resume(item.id); break;
    }

    obs?.subscribe({
      next: () => {
        this.feedback.showSuccess('Estado atualizado');
        this.loadNotifications();
      },
      error: err => {
        console.error('[VVN] action error', err);
        this.actionError = err?.error?.error || err?.message || 'Erro ao atualizar estado.';
      }
    });
  }

  onCreateSaved(): void {
    this.showCreate = false;
    this.loadNotifications();
  }

  canEdit(notification: VesselVisitNotification): boolean {
    return this.canCreate && (notification.status === 'InProgress' || notification.status === 'Rejected');
  }

  canSubmit(notification: VesselVisitNotification): boolean {
    return this.canCreate && notification.status === 'InProgress';
  }

  canWithdraw(notification: VesselVisitNotification): boolean {
    return this.canCreate && notification.status === 'InProgress';
  }

  canResume(notification: VesselVisitNotification): boolean {
    return this.canCreate && notification.status === 'Withdrawn';
  }

  canModerate(notification: VesselVisitNotification): boolean {
    return this.canApprove && notification.status === 'Pending';
  }

  setSort(field: keyof VesselVisitNotification): void {
    this.sortState = toggleSort(this.sortState, field);
    this.filteredNotifications = sortList(this.filteredNotifications, this.sortState);
  }

  private validateNotification(model: any): string[] {
    const errors: string[] = [];
    if (!model.vesselId) errors.push('VesselId e obrigatorio.');
    if (!model.representativeId) errors.push('RepresentativeId e obrigatorio.');
    if (!model.preferredDockId) errors.push('PreferredDockId e obrigatorio.');
    if (!model.estimatedArrival) errors.push('Estimated arrival e obrigatorio.');
    if (!model.estimatedDeparture) errors.push('Estimated departure e obrigatorio.');

    if (model.estimatedArrival && model.estimatedDeparture) {
      const arr = new Date(model.estimatedArrival);
      const dep = new Date(model.estimatedDeparture);
      if (arr >= dep) errors.push('Departure deve ser posterior ao arrival.');
    }
    return errors;
  }

  private toPayload(model: any): any {
    return {
      vesselId: Number(model.vesselId),
      representativeId: Number(model.representativeId),
      preferredDockId: Number(model.preferredDockId),
      estimatedArrival: new Date(model.estimatedArrival).toISOString(),
      estimatedDeparture: new Date(model.estimatedDeparture).toISOString(),
      cargoManifest: {
        containersToUnload: (model.cargoManifest?.containersToUnload || []).map((c: any) => ({
          containerId: c.containerId,
          type: c.type,
          weightKg: Number(c.weightKg) || 0,
          bay: Number(c.bay) || 0,
          row: Number(c.row) || 0,
          tier: Number(c.tier) || 0
        })),
        containersToLoad: (model.cargoManifest?.containersToLoad || []).map((c: any) => ({
          containerId: c.containerId,
          type: c.type,
          weightKg: Number(c.weightKg) || 0,
          bay: Number(c.bay) || 0,
          row: Number(c.row) || 0,
          tier: Number(c.tier) || 0
        }))
      },
      crewList: (model.crewList || []).map((m: any) => ({
        name: m.name,
        citizenId: m.citizenId,
        nationality: m.nationality
      }))
    };
  }
}
