import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { AuthorizationService } from '../../auth/authorization.service';
import { FeedbackService } from '../../services/feedback.service';
import { Qualification } from './qualification.model';
import { QualificationService } from './qualification.service';

@Component({
  selector: 'app-qualification-list',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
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

  goCreate(): void {
    this.router.navigate(['/dashboard/qualifications/new']);
  }

  goEdit(code: string): void {
    this.router.navigate(['/dashboard/qualifications', code, 'edit']);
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
