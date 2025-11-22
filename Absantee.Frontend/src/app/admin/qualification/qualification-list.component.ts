import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthorizationService } from '../../auth/authorization.service';
import { FeedbackService } from '../../services/feedback.service';
import { Qualification, QualificationService } from './qualification.service';

@Component({
  selector: 'app-qualification-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './qualification-list.component.html',
  styleUrls: ['./qualification-list.component.css']
})
export class QualificationListComponent implements OnInit {
  items: Qualification[] = [];
  search = '';
  loading = false;
  errorMessage = '';

  showCreate = false;
  createSubmitted = false;
  createModel: Partial<Qualification> = { code: '', name: '', description: '' };
  createError = '';

  editingCode: string | null = null;
  editModel: Partial<Qualification> = {};
  editError = '';

  constructor(
    private svc: QualificationService,
    private authz: AuthorizationService,
    private feedback: FeedbackService
  ) {}

  ngOnInit(): void {
    this.load();
  }

  get canManage(): boolean {
    return this.authz.hasPermission('manage_qualifications');
  }

  load(): void {
    this.loading = true;
    this.errorMessage = '';
    this.svc.list(this.search).subscribe({
      next: res => {
        this.items = res || [];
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
    this.showCreate = !this.showCreate;
    this.createSubmitted = false;
    this.createError = '';
    this.createModel = { code: '', name: '', description: '' };
  }

  create(): void {
    this.createSubmitted = true;
    this.createError = '';
    if (!this.createModel.code || !this.createModel.code.trim() || !this.createModel.name || !this.createModel.name.trim()) {
      this.createError = 'Code e Name sao obrigatorios.';
      return;
    }

    const payload = {
      code: this.createModel.code?.trim(),
      name: this.createModel.name?.trim(),
      description: this.createModel.description
    };

    this.svc.create(payload).subscribe({
      next: () => {
        this.feedback.showSuccess('Qualification criada');
        this.showCreate = false;
        this.load();
      },
      error: err => {
        console.error('[QualificationList] create error', err);
        this.createError = err?.error?.error || err?.message || 'Erro ao criar qualification.';
      }
    });
  }

  startEdit(item: Qualification): void {
    if (!this.canManage) return;
    this.editingCode = item.code;
    this.editModel = { ...item };
    this.editError = '';
  }

  cancelEdit(): void {
    this.editingCode = null;
    this.editModel = {};
  }

  saveEdit(): void {
    if (!this.editingCode) return;
    if (!this.editModel.name || !this.editModel.name.trim()) {
      this.editError = 'Name e obrigatorio.';
      return;
    }

    const payload = { name: this.editModel.name?.trim(), description: this.editModel.description };
    this.svc.update(this.editingCode, payload).subscribe({
      next: () => {
        this.feedback.showSuccess('Qualification atualizada');
        this.cancelEdit();
        this.load();
      },
      error: err => {
        console.error('[QualificationList] update error', err);
        this.editError = err?.error?.error || err?.message || 'Erro ao atualizar qualification.';
      }
    });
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
}
