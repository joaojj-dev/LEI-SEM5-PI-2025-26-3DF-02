import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IncidentService } from '../../services/incident.service';
import { Incident } from '../../models/incident.model';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-incident-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './incident-list.component.html',
  styleUrls: ['./incident-list.component.css']
})
export class IncidentListComponent implements OnInit {
  incidents: Incident[] = [];

  // Filters
  vesselId: string = '';
  startDate: string = '';
  endDate: string = '';
  status: string = '';
  severity: string = '';

  constructor(private incidentService: IncidentService) { }

  ngOnInit(): void {
    this.loadIncidents();
  }

  loadIncidents(): void {
    let active: boolean | undefined;
    if (this.status === 'active') active = true;
    else if (this.status === 'resolved') active = false;

    this.incidentService.getIncidents(
      this.vesselId || undefined,
      this.startDate || undefined,
      this.endDate || undefined,
      active,
      this.severity || undefined
    ).subscribe(data => {
      this.incidents = data;
    });
  }

  onFilterChange(): void {
    this.loadIncidents();
  }

  deleteIncident(id: string): void {
      if(confirm('Are you sure?')) {
          this.incidentService.deleteIncident(id).subscribe(() => {
              this.loadIncidents();
          });
      }
  }
}

