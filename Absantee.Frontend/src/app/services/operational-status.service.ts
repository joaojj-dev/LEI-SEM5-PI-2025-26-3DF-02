import { Injectable } from '@angular/core';
import { Observable, forkJoin, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { VesselVisitNotificationService } from '../admin/vessel-visit-notification/vessel-visit-notification.service';
import { PortLayoutService } from './port-layout.service';
import { VesselOperationalStatus, OperationalStatus } from '../models/operational-status.model';

@Injectable({ providedIn: 'root' })
export class OperationalStatusService {
  constructor(
    private vesselVisitService: VesselVisitNotificationService,
    private portLayoutService: PortLayoutService
  ) {}

  /**
   * Get operational status for all vessels in the port.
   * Combines vessel data with visit notifications to determine current operational state.
   */
  getOperationalStatus(): Observable<VesselOperationalStatus[]> {
    return forkJoin({
      vessels: this.portLayoutService.getVessels().pipe(catchError(() => of([]))),
      notifications: this.vesselVisitService.getAll().pipe(catchError(() => of([]))),
      docks: this.portLayoutService.getDocks().pipe(catchError(() => of([])))
    }).pipe(
      map(({ vessels, notifications, docks }) => {
        const statusMap = new Map<number, VesselOperationalStatus>();

        // Filter active notifications (Approved or InProgress)
        const activeNotifications = notifications.filter(
          n => n.status === 'Approved' || n.status === 'InProgress'
        );

        // Process each vessel
        vessels.forEach(vessel => {
          const vesselId = typeof vessel.id === 'string' ? parseInt(vessel.id) : vessel.id;

          // Find active notification for this vessel
          const notification = activeNotifications.find(n => n.vesselId === vesselId);

          // Default state: vessel is waiting if there is no active operation
          let status: OperationalStatus = 'waiting';
          let containersToLoad = 0;
          let containersToUnload = 0;
          let visitNotificationId: number | undefined;
          let estimatedArrival: string | undefined;
          let estimatedDeparture: string | undefined;
          let dockName: string | undefined;

          if (notification) {
            visitNotificationId = notification.id;
            estimatedArrival = notification.estimatedArrival;
            estimatedDeparture = notification.estimatedDeparture;

            // Find dock name
            const dock = docks.find(d => {
              const dockId = typeof d.id === 'string' ? parseInt(d.id) : d.id;
              return dockId === notification.preferredDockId;
            });
            dockName = dock?.name;

            // Determine operation type from cargo manifest
            if (notification.cargoManifest) {
              const loadContainers = notification.cargoManifest.containersToLoad || [];
              const unloadContainers = notification.cargoManifest.containersToUnload || [];

              containersToLoad = loadContainers.length;
              containersToUnload = unloadContainers.length;

              // Build container details for tooltip
              const containersToLoadDetails = loadContainers.map(c => ({
                containerId: c.containerId,
                type: c.type
              }));
              const containersToUnloadDetails = unloadContainers.map(c => ({
                containerId: c.containerId,
                type: c.type
              }));

              if (containersToLoad > 0 && containersToUnload > 0) {
                status = 'loading-unloading';
              } else if (containersToLoad > 0) {
                status = 'loading';
              } else if (containersToUnload > 0) {
                status = 'unloading';
              } else {
                // No containers to load/unload -> keep default 'waiting'
                status = 'waiting';
              }

              statusMap.set(vesselId, {
                vesselId,
                vesselName: vessel.name,
                status,
                containersToLoad,
                containersToUnload,
                containersToLoadDetails,
                containersToUnloadDetails,
                visitNotificationId,
                estimatedArrival,
                estimatedDeparture,
                dockName,
                lastUpdated: new Date()
              });
            } else {
              // No cargo manifest -> keep default 'waiting'
              statusMap.set(vesselId, {
                vesselId,
                vesselName: vessel.name,
                status: 'waiting',
                containersToLoad: 0,
                containersToUnload: 0,
                visitNotificationId,
                estimatedArrival,
                estimatedDeparture,
                dockName,
                lastUpdated: new Date()
              });
            }
          } else {
            // No notification -> vessel is waiting
            statusMap.set(vesselId, {
              vesselId,
              vesselName: vessel.name,
              status: 'waiting',
              containersToLoad: 0,
              containersToUnload: 0,
              lastUpdated: new Date()
            });
          }
        });

        return Array.from(statusMap.values());
      })
    );
  }

  /**
   * Get status legend for UI display
   */
  getStatusLegend() {
    return [
      {
        status: 'waiting' as OperationalStatus,
        label: 'Waiting',
        icon: '⏳',
        description: 'Vessel without vessel visit notifications assigned',
        color: '#3B82F6'
      },
      {
        status: 'loading' as OperationalStatus,
        label: 'Loading',
        icon: '📦',
        description: 'Loading containers onto vessel',
        color: '#10B981'
      },
      {
        status: 'unloading' as OperationalStatus,
        label: 'Unloading',
        icon: '📤',
        description: 'Unloading containers from vessel',
        color: '#F59E0B'
      },
      {
        status: 'loading-unloading' as OperationalStatus,
        label: 'Loading & Unloading',
        icon: '🔄',
        description: 'Both loading and unloading operations',
        color: '#EF4444'
      }
    ];
  }
}
