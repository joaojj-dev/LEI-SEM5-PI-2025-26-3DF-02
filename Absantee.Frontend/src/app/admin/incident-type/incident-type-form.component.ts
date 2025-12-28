import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { IncidentTypeService } from './incident-type.service';
import { IncidentType, IncidentTypeRequest, IncidentTypeUpdateRequest } from './incident-type.model';

@Component({
  selector: 'app-incident-type-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './incident-type-form.component.html',
  styleUrls: ['./incident-type-form.component.css']
})
export class IncidentTypeFormComponent implements OnInit {
  id: string | null = null;
  isEditMode = false;
  code = '';
  name: string = '';
  description: string = '';
  severity: string = 'Minor';
  parentIncidentTypeId: string | null = null;
  availableParents: IncidentType[] = [];
  errorMessage: string | null = null;

  constructor(
    private incidentTypeService: IncidentTypeService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id');
    this.loadParents();
    if (this.id) {
      this.isEditMode = true;
      this.loadIncidentType(this.id);
    }
  }

  loadParents(): void {
    this.incidentTypeService.getAll().subscribe(types => {
      this.availableParents = this.id ? types.filter(p => p.id !== this.id) : types;
    });
  }

  loadIncidentType(id: string): void {
    this.incidentTypeService.getById(id).subscribe({
      next: type => {
        this.code = type.code;
        this.name = type.name;
        this.description = type.description ?? '';
        this.severity = type.severity ?? 'Minor';
        this.parentIncidentTypeId = type.parentIncidentTypeId ?? null;
        this.availableParents = this.availableParents.filter(p => p.id !== id);
      },
      error: err => {
        this.errorMessage = err?.error?.message || 'Failed to load incident type.';
      }
    });
  }

  onSubmit(): void {
    if (!this.name || !this.code || !this.severity) return;
    this.errorMessage = null;

    if (this.isEditMode && this.id) {
      const updateReq: IncidentTypeUpdateRequest = {
        name: this.name,
        severity: this.severity,
        description: this.description,
        parentIncidentTypeId: this.parentIncidentTypeId || null
      };
      this.incidentTypeService.update(this.code, updateReq).subscribe({
        next: () => {
          this.router.navigate(['/dashboard/incident-types']);
        },
        error: err => {
          this.errorMessage = err?.error?.message || 'Failed to update incident type.';
        }
      });
    } else {
      const createReq: IncidentTypeRequest = {
        code: this.code,
        name: this.name,
        severity: this.severity,
        description: this.description,
        parentIncidentTypeId: this.parentIncidentTypeId || null
      };
      this.incidentTypeService.create(createReq).subscribe({
        next: () => {
          this.router.navigate(['/dashboard/incident-types']);
        },
        error: err => {
          this.errorMessage = err?.error?.message || 'Failed to create incident type.';
        }
      });
    }
  }
}
