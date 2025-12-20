import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { IncidentService } from '../../services/incident.service';
import { AuthService } from '../../auth/auth.service';
import { Incident, IncidentType, CreateIncidentDto, UpdateIncidentDto } from '../../models/incident.model';
import { VesselVisitNotificationService, VesselVisitNotification } from '../../admin/vessel-visit-notification/vessel-visit-notification.service';

@Component({
  selector: 'app-incident-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './incident-form.component.html',
  styleUrls: ['./incident-form.component.css']
})
export class IncidentFormComponent implements OnInit {
  id: string | null = null;
  isEditMode = false;

  incidentTypes: IncidentType[] = [];
  vves: VesselVisitNotification[] = [];
  ongoingVves: VesselVisitNotification[] = [];
  upcomingVves: VesselVisitNotification[] = [];
  otherVves: VesselVisitNotification[] = [];

  // Form model
  incidentTypeId: string = '';
  startTime: string = '';
  endTime: string = '';
  severity: string = 'Minor';
  description: string = '';
  responsibleUserId: string = '';
  selectedVveIds: string[] = [];

  constructor(
    private incidentService: IncidentService,
    private vveService: VesselVisitNotificationService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.responsibleUserId = this.authService.getUserExternalId() || 'unknown';
    this.loadIncidentTypes();
    this.loadVves();

    this.id = this.route.snapshot.paramMap.get('id');
    if (this.id) {
      this.isEditMode = true;
      this.loadIncident(this.id);
    }
  }

  loadIncidentTypes(): void {
    this.incidentService.getIncidentTypes().subscribe(types => this.incidentTypes = types);
  }

  loadVves(): void {
    this.vveService.getAll().subscribe(vves => {
      this.vves = vves;
      this.categorizeVves();
    });
  }

  categorizeVves(): void {
    const now = new Date();
    this.ongoingVves = [];
    this.upcomingVves = [];
    this.otherVves = [];

    this.vves.forEach(vve => {
      const start = new Date(vve.estimatedArrival);
      const end = new Date(vve.estimatedDeparture);

      if (start <= now && end >= now) {
        this.ongoingVves.push(vve);
      } else if (start > now) {
        this.upcomingVves.push(vve);
      } else {
        this.otherVves.push(vve);
      }
    });
  }

  selectAll(group: VesselVisitNotification[]): void {
    group.forEach(vve => {
      const idStr = vve.id.toString();
      if (!this.selectedVveIds.includes(idStr)) {
        this.selectedVveIds.push(idStr);
      }
    });
  }

  deselectAll(group: VesselVisitNotification[]): void {
    group.forEach(vve => {
      const idStr = vve.id.toString();
      const index = this.selectedVveIds.indexOf(idStr);
      if (index > -1) {
        this.selectedVveIds.splice(index, 1);
      }
    });
  }

  loadIncident(id: string): void {
    this.incidentService.getIncident(id).subscribe(incident => {
      this.incidentTypeId = incident.incidentType.id;
      this.startTime = incident.startTime;
      this.endTime = incident.endTime || '';
      this.severity = incident.severity;
      this.description = incident.description;
      this.responsibleUserId = incident.responsibleUserId;
      this.selectedVveIds = incident.affectedVveIds;
    });
  }

  onSubmit(): void {
    if (this.isEditMode && this.id) {
      const dto: UpdateIncidentDto = {
        severity: this.severity,
        description: this.description,
        endTime: this.endTime || undefined,
        affectedVveIds: this.selectedVveIds
      };
      this.incidentService.updateIncident(this.id, dto).subscribe(() => {
        this.router.navigate(['/incidents']);
      });
    } else {
      const dto: CreateIncidentDto = {
        incidentTypeId: this.incidentTypeId,
        startTime: this.startTime,
        severity: this.severity,
        description: this.description,
        responsibleUserId: this.responsibleUserId,
        affectedVveIds: this.selectedVveIds
      };
      this.incidentService.createIncident(dto).subscribe(() => {
        this.router.navigate(['/incidents']);
      });
    }
  }

  toggleVveSelection(vveId: number): void {
      const idStr = vveId.toString();
      const index = this.selectedVveIds.indexOf(idStr);
      if (index > -1) {
          this.selectedVveIds.splice(index, 1);
      } else {
          this.selectedVveIds.push(idStr);
      }
  }

  isVveSelected(vveId: number): boolean {
      return this.selectedVveIds.includes(vveId.toString());
  }
}
