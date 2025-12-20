import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { IncidentService } from '../../services/incident.service';
import { IncidentType } from '../../models/incident.model';

@Component({
  selector: 'app-incident-type-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './incident-type-list.component.html',
  styleUrls: ['./incident-type-list.component.css']
})
export class IncidentTypeListComponent implements OnInit {
  incidentTypes: IncidentType[] = [];

  constructor(private incidentService: IncidentService) { }

  ngOnInit(): void {
    this.loadIncidentTypes();
  }

  loadIncidentTypes(): void {
    this.incidentService.getIncidentTypes().subscribe(types => {
      this.incidentTypes = types;
    });
  }
}

