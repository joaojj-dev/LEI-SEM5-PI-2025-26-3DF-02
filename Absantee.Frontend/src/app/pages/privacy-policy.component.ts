import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PrivacyPolicy, PrivacyPolicyService } from '../services/privacy-policy.service';
import { DataRightsService, DataRightsRequestType } from '../services/data-rights.service';
import { SafeUrlPipe } from '../pipes/safe-url.pipe';

@Component({
  standalone: true,
  selector: 'app-privacy-policy',
  imports: [CommonModule, FormsModule, SafeUrlPipe],
  templateUrl: './privacy-policy.component.html',
  styleUrls: ['./privacy-policy.component.css']
})
export class PrivacyPolicyComponent implements OnInit {
  currentPolicy?: PrivacyPolicy;
  history: PrivacyPolicy[] = [];
  nonUserMessage = '';
  selectedHistory?: PrivacyPolicy | null;
  selectedVersion?: string;
  previewPolicy?: PrivacyPolicy | null;
  previewUrl: string | null = null;
  nonUserForm: { contactEmail: string; contactName?: string; requestType: DataRightsRequestType; additionalDetails?: string } = {
    contactEmail: '',
    contactName: '',
    requestType: 'Access',
    additionalDetails: ''
  };

  constructor(private privacyPolicyService: PrivacyPolicyService, private dataRightsService: DataRightsService) {}

  ngOnInit(): void {
    this.privacyPolicyService.getCurrent().subscribe(policy => this.currentPolicy = policy);
    this.privacyPolicyService.getHistory().subscribe(list => {
      this.history = list;
      this.selectedHistory = null;
      this.selectedVersion = 'ALL';
    });
  }

  submitNonUserRequest(): void {
    this.dataRightsService.createNonUserRequest({
      requestType: this.nonUserForm.requestType,
      contactEmail: this.nonUserForm.contactEmail,
      contactName: this.nonUserForm.contactName,
      additionalDetails: this.nonUserForm.additionalDetails
    }).subscribe(() => {
      this.nonUserMessage = 'Request received and acknowledged.';
      // Clear the form to avoid duplicate spam and give user visual feedback
      this.nonUserForm = {
        contactEmail: '',
        contactName: '',
        requestType: 'Access',
        additionalDetails: ''
      };
    });
  }

  downloadPdf(policyId?: number): void {
    this.privacyPolicyService.downloadPdf(policyId).subscribe(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'privacy-policy.pdf';
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }

  onSelectVersion(version: string): void {
    if (version === 'ALL') {
      this.selectedHistory = null;
      this.selectedVersion = 'ALL';
      return;
    }
    this.selectedHistory = this.history.find(h => h.version === version) || null;
  }

  preview(policy: PrivacyPolicy): void {
    if (!policy.hasPdf || !policy.id) return;
    this.privacyPolicyService.downloadPdf(policy.id).subscribe(blob => {
      if (this.previewUrl) {
        URL.revokeObjectURL(this.previewUrl);
      }
      this.previewUrl = URL.createObjectURL(blob);
      this.previewPolicy = policy;
    });
  }

  closePreview(): void {
    if (this.previewUrl) {
      URL.revokeObjectURL(this.previewUrl);
    }
    this.previewUrl = null;
    this.previewPolicy = null;
  }
}
