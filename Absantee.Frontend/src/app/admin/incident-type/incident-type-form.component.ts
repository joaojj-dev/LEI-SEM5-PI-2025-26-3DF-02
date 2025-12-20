import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { IncidentService } from '../../services/incident.service';
import { CreateIncidentTypeDto } from '../../models/incident.model';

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
  name: string = '';
  description: string = '';

  constructor(
    private incidentService: IncidentService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id');
    if (this.id) {
      this.isEditMode = true;
      this.loadIncidentType(this.id);
    }
  }

  loadIncidentType(id: string): void {
    this.incidentService.getIncidentType(id).subscribe(type => {
      this.name = type.name;
      this.description = type.description;
    });
  }

  onSubmit(): void {
    const dto: CreateIncidentTypeDto = {
      name: this.name,
      description: this.description
    };

    if (this.isEditMode && this.id) {
      this.incidentService.updateIncidentType(this.id, dto).subscribe(() => {
        this.router.navigate(['/dashboard/incident-types']);
      });
    } else {
      this.incidentService.createIncidentType(dto).subscribe(() => {
        this.router.navigate(['/dashboard/incident-types']);
      });
    }
  }
}
