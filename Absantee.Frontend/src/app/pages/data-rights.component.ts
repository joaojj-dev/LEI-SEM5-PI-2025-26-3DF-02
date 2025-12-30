import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DataRightsRequest, DataRightsRequestType, DataRightsService } from '../services/data-rights.service';

@Component({
  standalone: true,
  selector: 'app-data-rights',
  imports: [CommonModule, FormsModule],
  templateUrl: './data-rights.component.html',
  styleUrls: ['./data-rights.component.css']
})
export class DataRightsComponent implements OnInit {
  requests: DataRightsRequest[] = [];
  message = '';
  error = '';
  submitting = false;
  form: { requestType: DataRightsRequestType; requestedFields?: string; additionalDetails?: string } = {
    requestType: 'Access',
    requestedFields: '',
    additionalDetails: ''
  };

  constructor(private dataRightsService: DataRightsService) {}

  ngOnInit(): void {
    this.loadRequests();
  }

  loadRequests(): void {
    this.dataRightsService.getMyRequests().subscribe(list => this.requests = list);
  }

  submit(): void {
    this.dataRightsService.createUserRequest({
      requestType: this.form.requestType,
      requestedFields: this.form.requestedFields,
      additionalDetails: this.form.additionalDetails
    }).subscribe({
      next: () => {
        this.message = 'Request submitted and acknowledged.';
        this.error = '';
        // Reset the form to avoid duplicate spam
        this.form = {
          requestType: 'Access',
          requestedFields: '',
          additionalDetails: ''
        };
        this.loadRequests();
      },
      error: (err) => {
        this.error = 'Failed to submit request. Please try again.';
        this.message = '';
        console.error('Data rights submit failed', err);
      }
    }).add(() => {
      this.submitting = false;
    });
  }

  download(format: 'json' | 'pdf'): void {
    this.dataRightsService.exportMyData(format).subscribe(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = format === 'pdf' ? 'user-data.pdf' : 'user-data.json';
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }
}
