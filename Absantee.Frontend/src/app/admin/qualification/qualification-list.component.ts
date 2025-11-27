import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { AuthorizationService } from '../../auth/authorization.service';
import { FeedbackService } from '../../services/feedback.service';
import { Qualification } from './qualification.model';
import { QualificationService } from './qualification.service';
import { QualificationFormComponent } from './qualification-form.component';
import { sortList, toggleSort, SortState } from '../shared/sort-helpers';

@Component({
  selector: 'app-qualification-list',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule, QualificationFormComponent],
  templateUrl: './qualification-list.component.html',
  styleUrls: ['./qualification-list.component.css']
})
export class QualificationListComponent implements OnInit {
  items: Qualification[] = [];
  search = '';
  loading = false;
  errorMessage = '';
  sortState: SortState<Qualification> = { field: 'code', direction: 'asc' };

  showCreatePanel = false;
  editingQualification: Qualification | null = null;
  editError = '';

  constructor(
    private svc: QualificationService,
    private authz: AuthorizationService,
    private feedback: FeedbackService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.load();
  }

  get canManage(): boolean {
    return this.authz.hasPermission('manage_qualifications');
  }

  load(): void {
    this.editingQualification = null;
    this.loading = true;
    this.errorMessage = '';
    this.svc.list(this.search).subscribe({
      next: res => {
        this.items = sortList(res || [], this.sortState);
        this.loading = false;
      },
      error: err => {
        console.error('[QualificationList] load error', err);
        this.errorMessage = err?.error?.error || err?.message || 'Erro ao carregar qualifications.';
        this.loading = false;
      }
    });
  }

  toggleCreate(): void {
    this.showCreatePanel = !this.showCreatePanel;
  }

  delete(code: string): void {
    if (!this.canManage) return;
    const confirmed = confirm('Eliminar qualification ' + code + '?');
    if (!confirmed) return;

    this.svc.delete(code).subscribe({
      next: () => {
            this.feedback.showSuccess('Qualification eliminada');
            this.load();
          },
          error: err => {
            console.error('[QualificationList] delete error', err);
            this.errorMessage = err?.error?.error || err?.message || 'Erro ao eliminar qualification.';
      }
    });
  }

  isEditing(item: Qualification): boolean {
    return !!this.editingQualification && this.editingQualification.code === item.code;
  }

  startEdit(item: Qualification): void {
    if (!this.canManage) return;
    this.editingQualification = { ...item };
  }

  cancelEdit(): void {
    this.editingQualification = null;
  }

  applyUpdate(): void {
    if (!this.editingQualification) return;
    this.svc.update(this.editingQualification.code, {
      name: this.editingQualification.name,
      description: this.editingQualification.description
    }).subscribe({
      next: () => {
        this.feedback.showSuccess('Qualification atualizada');
        this.cancelEdit();
        this.load();
      },
      error: err => {
        console.error('[QualificationList] update error', err);
        this.editError = 'Erro ao atualizar qualification';
        this.feedback.showError(this.editError);
      }
    });
  }

  onCreateSaved(): void {
    this.showCreatePanel = false;
    this.load();
  }

  setSort(field: keyof Qualification): void {
    this.sortState = toggleSort(this.sortState, field);
    this.items = sortList(this.items, this.sortState);
  }
}
