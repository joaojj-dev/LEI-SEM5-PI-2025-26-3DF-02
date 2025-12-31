import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PrivacyPolicy, PrivacyPolicyService } from '../../services/privacy-policy.service';
import { SafeUrlPipe } from '../../pipes/safe-url.pipe';

@Component({
  selector: 'app-privacy-policy-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, SafeUrlPipe],
  templateUrl: './privacy-policy-admin.component.html',
  styleUrls: ['./privacy-policy-admin.component.css']
})
export class PrivacyPolicyAdminComponent implements OnInit {
  currentPolicy?: PrivacyPolicy | null;
  history: PrivacyPolicy[] = [];
  previewPolicy?: PrivacyPolicy | null;
  previewPdfUrl?: string | null;
  version = '';
  summary = '';
  file: File | null = null;
  complianceConfirmed = false;
  fileName = '';
  dragOver = false;
  uploading = false;
  successMessage = '';
  errorMessage = '';

  constructor(private policyService: PrivacyPolicyService) {}

  ngOnInit(): void {
    this.loadCurrent();
    this.loadHistory();
  }

  loadCurrent(): void {
    this.policyService.getCurrent().subscribe({
      next: policy => this.currentPolicy = policy,
      error: () => this.currentPolicy = null
    });
  }

  loadHistory(): void {
    this.policyService.getHistory(true).subscribe({
      next: list => this.history = list,
      error: () => this.history = []
    });
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragOver = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.dragOver = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragOver = false;
    if (!event.dataTransfer || !event.dataTransfer.files?.length) return;
    this.setFile(event.dataTransfer.files[0]);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.setFile(input.files[0]);
    }
  }

  private setFile(file: File): void {
    if (file.type !== 'application/pdf') {
      this.errorMessage = 'Only PDF files are allowed.';
      this.clearFile();
      return;
    }
    this.file = file;
    this.fileName = file.name;
    this.errorMessage = '';
    this.successMessage = '';
  }

  clearFile(): void {
    this.file = null;
    this.fileName = '';
  }

  preview(policy: PrivacyPolicy): void {
    if (policy.hasPdf && policy.id) {
      this.policyService.downloadPdf(policy.id).subscribe(blob => {
        if (this.previewPdfUrl) {
          URL.revokeObjectURL(this.previewPdfUrl);
        }
        this.previewPdfUrl = URL.createObjectURL(blob);
        this.previewPolicy = policy;
      });
    } else {
      this.previewPolicy = policy;
      this.previewPdfUrl = null;
    }
  }

  closePreview(): void {
    this.previewPolicy = null;
    if (this.previewPdfUrl) {
      URL.revokeObjectURL(this.previewPdfUrl);
      this.previewPdfUrl = null;
    }
  }

  downloadPdf(policyId?: number): void {
    this.policyService.downloadPdf(policyId).subscribe(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'privacy-policy.pdf';
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }

  archive(item: PrivacyPolicy): void {
    if (!item.id || item.isCurrent || item.isArchived) return;
    this.policyService.archive(item.id).subscribe({
      next: () => this.loadHistory(),
      error: err => {
        console.error('Failed to archive policy', err);
        this.errorMessage = err?.error?.message || err.message || 'Failed to archive policy';
      }
    });
  }

  remove(item: PrivacyPolicy): void {
    if (!item.id || item.isCurrent) return;
    this.policyService.delete(item.id).subscribe({
      next: () => {
        this.loadHistory();
        if (this.currentPolicy?.id === item.id) {
          this.currentPolicy = null;
        }
      },
      error: err => {
        console.error('Failed to delete policy', err);
        this.errorMessage = err?.error?.message || err.message || 'Failed to delete policy';
      }
    });
  }

  submit(): void {
    this.successMessage = '';
    this.errorMessage = '';
    if (!this.version || !this.file) {
      this.errorMessage = 'Version and PDF file are required.';
      return;
    }
    if (!this.complianceConfirmed) {
      this.errorMessage = 'Please confirm the GDPR checklist before publishing.';
      return;
    }

    this.uploading = true;
    this.policyService.publishPdf(this.version.trim(), this.summary.trim() || undefined, this.file).subscribe({
      next: policy => {
        this.successMessage = `Policy version ${policy.version} published successfully.`;
        this.uploading = false;
        this.version = '';
        this.summary = '';
        this.clearFile();
        this.complianceConfirmed = false;
        this.currentPolicy = policy;
        this.loadHistory();
      },
      error: err => {
        this.uploading = false;
        const msg = err?.error?.message || err.message || 'Failed to publish policy PDF';
        this.errorMessage = msg;
      }
    });
  }
}
