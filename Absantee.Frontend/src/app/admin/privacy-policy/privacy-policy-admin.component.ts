import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PrivacyPolicy, PrivacyPolicyService } from '../../services/privacy-policy.service';

@Component({
  selector: 'app-privacy-policy-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './privacy-policy-admin.component.html',
  styleUrls: ['./privacy-policy-admin.component.css']
})
export class PrivacyPolicyAdminComponent implements OnInit {
  currentPolicy?: PrivacyPolicy | null;
  version = '';
  summary = '';
  file: File | null = null;
  fileName = '';
  dragOver = false;
  uploading = false;
  successMessage = '';
  errorMessage = '';

  constructor(private policyService: PrivacyPolicyService) {}

  ngOnInit(): void {
    this.loadCurrent();
  }

  loadCurrent(): void {
    this.policyService.getCurrent().subscribe({
      next: policy => this.currentPolicy = policy,
      error: () => this.currentPolicy = null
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

  downloadPdf(): void {
    this.policyService.downloadPdf().subscribe(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'privacy-policy.pdf';
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }

  submit(): void {
    this.successMessage = '';
    this.errorMessage = '';
    if (!this.version || !this.file) {
      this.errorMessage = 'Version and PDF file are required.';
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
        this.currentPolicy = policy;
      },
      error: err => {
        this.uploading = false;
        const msg = err?.error?.message || err.message || 'Failed to publish policy PDF';
        this.errorMessage = msg;
      }
    });
  }
}
