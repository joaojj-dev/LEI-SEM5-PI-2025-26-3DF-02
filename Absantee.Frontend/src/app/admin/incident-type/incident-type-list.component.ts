import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IncidentType, IncidentTypeRequest } from './incident-type.model';
import { IncidentTypeService } from './incident-type.service';

@Component({
  selector: 'app-incident-type-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './incident-type-list.component.html',
  styleUrls: ['./incident-type-list.component.css']
})
export class IncidentTypeListComponent implements OnInit {
  incidentTypes: IncidentType[] = [];
  roots: IncidentType[] = [];
  filtered: IncidentType[] = [];
  parentNameMap: Record<string, string> = {};
  loading = false;
  error: string | null = null;
  successMessage: string | null = null;

  // Filters
  searchTerm = '';
  parentFilter: string | null = '';
  severityFilter: string | null = null;

  // Form modal flags
  showForm = false;
  isEditMode = false;
  editingId: string | null = null;

  // Form model
  formModel: IncidentTypeRequest = {
    code: '',
    name: '',
    severity: 'Minor',
    description: '',
    parentIncidentTypeId: null
  };

  severityOptions = ['Minor', 'Major', 'Critical', 'Info'];

  constructor(private service: IncidentTypeService) {}

  ngOnInit(): void {
    this.loadIncidentTypes();
  }

  loadIncidentTypes(): void {
    this.loading = true;
    this.error = null;
    this.service.getAll().subscribe({
      next: (data) => {
        this.incidentTypes = data;
        this.roots = data.filter(t => !t.parentIncidentTypeId);
        this.parentNameMap = {};
        this.incidentTypes.forEach(t => {
          if (t.parentIncidentTypeId) {
            const parent = this.incidentTypes.find(p => p.id === t.parentIncidentTypeId);
            if (parent) {
              this.parentNameMap[t.id] = parent.name;
            }
          }
        });
        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.error = 'Failed to load incident types.';
        this.loading = false;
      }
    });
  }

  getParentName(item: IncidentType): string {
    if (!item.parentIncidentTypeId) return '—';
    return this.incidentTypes.find(r => r.id === item.parentIncidentTypeId)?.name || '—';
  }

  parentCandidates(): IncidentType[] {
    return this.incidentTypes.filter(t => t.id !== this.editingId);
  }

  applyFilters(): void {
    const term = this.searchTerm.trim().toLowerCase();
    this.filtered = this.incidentTypes.filter(t => {
      const matchesTerm =
        !term ||
        t.code.toLowerCase().includes(term) ||
        t.name.toLowerCase().includes(term) ||
        (t.description || '').toLowerCase().includes(term);
      const matchesParent = !this.parentFilter || t.parentIncidentTypeId === this.parentFilter;
      const matchesSeverity = !this.severityFilter || t.severity === this.severityFilter;
      return matchesTerm && matchesParent && matchesSeverity;
    }).sort((a, b) => a.code.localeCompare(b.code));
  }

  resetForm(): void {
    this.formModel = {
      code: '',
      name: '',
      severity: 'Minor',
      description: '',
      parentIncidentTypeId: null
    };
    this.editingId = null;
    this.isEditMode = false;
  }

  openCreate(): void {
    this.resetForm();
    this.showForm = true;
  }

  openEdit(item: IncidentType): void {
    this.formModel = {
      code: item.code,
      name: item.name,
      severity: item.severity,
      description: item.description,
      parentIncidentTypeId: item.parentIncidentTypeId ?? null
    };
    this.editingId = item.id;
    this.isEditMode = true;
    this.showForm = true;
  }

  cancelForm(): void {
    this.showForm = false;
    this.resetForm();
  }

  save(): void {
    if (!this.formModel.code || !this.formModel.name) {
      this.error = 'Code and Name are required.';
      return;
    }

    const payload: IncidentTypeRequest = {
      code: this.formModel.code.trim(),
      name: this.formModel.name.trim(),
      severity: this.formModel.severity?.trim() || 'Minor',
      description: this.formModel.description?.trim(),
      parentIncidentTypeId: this.formModel.parentIncidentTypeId || null
    };

    if (this.isEditMode && this.editingId) {
      this.service.update(this.editingId, payload).subscribe({
        next: () => {
          this.successMessage = 'Incident type updated successfully.';
          this.showForm = false;
          this.resetForm();
          this.loadIncidentTypes();
        },
        error: (err) => {
          console.error(err);
          this.error = err?.error?.title || 'Failed to update incident type.';
        }
      });
    } else {
      this.service.create(payload).subscribe({
        next: () => {
          this.successMessage = 'Incident type created successfully.';
          this.showForm = false;
          this.resetForm();
          this.loadIncidentTypes();
        },
        error: (err) => {
          console.error(err);
          this.error = err?.error?.title || 'Failed to create incident type.';
        }
      });
    }
  }

  delete(item: IncidentType): void {
    if (!confirm(`Delete incident type ${item.code}?`)) return;
    this.service.delete(item.id).subscribe({
      next: () => this.loadIncidentTypes(),
      error: (err) => {
        console.error(err);
        alert('Failed to delete incident type.');
      }
    });
  }
}
