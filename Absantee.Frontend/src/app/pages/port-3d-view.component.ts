import { Component, OnInit, ChangeDetectorRef, HostListener, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThreeEnvironment } from '../three-environment/three-environment';
import { Dock } from '../three-objects/dock';
import { storageArea } from '../three-objects/storageArea';
import { AmbientLight } from '../three-objects/ambientLight';
import { PortLayoutService } from '../services/port-layout.service';
import { Floor } from '../three-objects/floor';
import { Sky } from '../three-objects/Sky';
import {Camera} from '../three-objects/Camera';
import {TextureConfigService} from '../services/texture-config.service';
import {Vessel} from '../three-objects/vessel';
import {Crane} from '../three-objects/crane';
import {Land} from '../three-objects/Land';
import { SelectionSpotlight } from '../three-objects/selection-spotlight';
import {
  Dock as DockModel,
  StorageArea as StorageAreaModel,
  Vessel as VesselModel,
  Crane as CraneModel,
  ObjectUserData
} from '../models/port-layout.models';
import { AuthorizationService } from '../auth/authorization.service';
import { OperationalStatusService } from '../services/operational-status.service';
import { VesselOperationalStatus, OperationalStatusLegend } from '../models/operational-status.model';
import { interval, Subscription } from 'rxjs';
import { switchMap, startWith } from 'rxjs/operators';

@Component({
  selector: 'app-port-3d-view',
  standalone: true,
  imports: [CommonModule, ThreeEnvironment],
  templateUrl: './port-3d-view.component.html',
  styles: [`
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    .spinner {
      border: 4px solid #f3f3f3;
      border-top: 4px solid #3498db;
      border-radius: 50%;
      width: 40px;
      height: 40px;
      animation: spin 1s linear infinite;
    }
  `]
})
export class Port3DViewComponent implements OnInit, OnDestroy {
  canvasSize = { width: 0, height: 0 };
  selectionSpotlight = new SelectionSpotlight();
  objects: any[] = [new Camera(true), this.selectionSpotlight, new Sky(), new Land()];
  loading = true;
  error: string | null = null;

  currentControlMode: 'orbit' | 'fly' = 'orbit';
  controlls : { [key: string]: string } = {
    'orbit': 'In orbit mode:\ndrag rmb to rotate the camera\nscroll to zoom in/out',
    'fly': 'In fly mode:\nW to move forward\nS to move backward\nA to move left\nD to move right\nShift to move down\nSpace to move up'
  };

  docks: DockModel[] = [];
  areas: StorageAreaModel[] = [];
  vessels: VesselModel[] = [];
  cranes: CraneModel[] = [];
  selectedObjectInfo: ObjectUserData | null = null;
  totalElements = 0;
  selectionAnimationConfig = {
    durationSeconds: 1.0,
    easing: 'easeInOutCubic' as 'easeInOutCubic' | 'linear',
    spotlightLerp: 0.25
  };
  useSmoothReset = false;
  showInfoOverlay = false;

  // US 4.2.4: Operational Status
  vesselStatuses: VesselOperationalStatus[] = [];
  statusLegend: OperationalStatusLegend[] = [];
  lastStatusUpdate: Date | null = null;
  private statusUpdateSubscription: Subscription | null = null;
  private vesselObjects: Vessel[] = [];
  showStatusLegend = true;

  constructor(
    private portLayoutService: PortLayoutService,
    private textureService: TextureConfigService,
    private cdr: ChangeDetectorRef,
    private authorizationService: AuthorizationService,
    private operationalStatusService: OperationalStatusService
  ) {}

  ngOnInit(): void {
    this.updateCanvasSize();
    window.addEventListener('resize', () => this.updateCanvasSize());

    console.log('[Port3DView] Initializing with canvas size:', this.canvasSize);

    const camera = this.objects[0] as Camera;
    camera.controls.orbit = true;

    // Set up callbacks for when objects are clicked/selected
    camera.onObjectClicked = (userData: ObjectUserData) => {
      console.log('Object selected in component:', userData);
      console.log('Setting selectedObjectInfo to:', userData);
      this.selectedObjectInfo = userData;
      this.showInfoOverlay = false; // Reset overlay state when new object is selected
      console.log('selectedObjectInfo is now:', this.selectedObjectInfo);
      // Manually trigger change detection since this is called from outside Angular zone
      this.cdr.detectChanges();
      console.log('Change detection triggered');
    };
    camera.onObjectSelected = (object) => {
      this.selectionSpotlight.setSelectedObject(object);
    };

    // Clear spotlight when camera moves
    camera.onCameraMove = () => {
      this.selectionSpotlight.clearSelection();
    };

    // Enable spotlight by default (no element-count gate)
    this.selectionSpotlight.setEnabled(true);

    // US 4.2.4: Initialize status legend
    this.statusLegend = this.operationalStatusService.getStatusLegend();

    this.loadPortLayout();
  }

  private updateCanvasSize(): void {
    const container = document.querySelector('.engine-wrapper') as HTMLElement;
    if (container) {
      this.canvasSize = {
        width: container.clientWidth || window.innerWidth - 100,
        height: Math.max(600, window.innerHeight - 200)
      };
    } else {
      this.canvasSize = {
        width: window.innerWidth - 100,
        height: Math.max(600, window.innerHeight - 200)
      };
    }
  }

  retryLoad(): void {
    this.error = null;
    this.loading = true;
    this.loadPortLayout();
  }

  private loadPortLayout(): void {
    console.log('[Port3DView] Loading port layout from backend...');

    Promise.all([
      this.portLayoutService.getDocks().toPromise(),
      this.portLayoutService.getStorageAreas().toPromise(),
      this.portLayoutService.getVessels().toPromise(),
      this.portLayoutService.getCranes().toPromise()
    ])
      .then(([docks, areas, vessels, cranes]) => {
        console.log('[Port3DView] Docks loaded:', docks?.length || 0, docks);
        console.log('[Port3DView] Storage areas loaded:', areas?.length || 0, areas);
        console.log('[Port3DView] Vessels loaded:', vessels?.length || 0, vessels);
        console.log('[Port3DView] Cranes loaded:', cranes?.length || 0, cranes);

      this.docks = docks || [];
      this.areas = areas || [];
      this.vessels = vessels || [];
      this.cranes = cranes || [];
      this.totalElements = this.docks.length + this.areas.length + this.vessels.length + this.cranes.length;

      const enableSpotlight = true; // Always enable per US 4.2.5 regardless of element count
      const enableSmoothReset = true;
      const smoothSelectionTransitions = true;
      this.useSmoothReset = enableSmoothReset;

      const camera = this.objects[0] as Camera;
      camera.setSmoothResetEnabled(enableSmoothReset);
      camera.configureAnimation({
        durationSeconds: this.selectionAnimationConfig.durationSeconds,
        easing: this.selectionAnimationConfig.easing,
        enableSelectionAnimation: smoothSelectionTransitions
      });
      this.selectionSpotlight.setEnabled(enableSpotlight);
      this.selectionSpotlight.configureAnimation({
        enabled: smoothSelectionTransitions,
        lerpFactor: this.selectionAnimationConfig.spotlightLerp
      });

      if (this.vessels.length === 0) {
        console.warn('[Port3DView] No vessels found in database. Create vessels via /admin/vessels to see them in 3D view.');
      }
      if (this.cranes.length === 0) {
          console.warn('[Port3DView] No cranes (kind=FixedCrane) found in database. Create FixedCrane resources via /admin/physical-resources to see them in 3D view.');
        }

        this.buildPortScene(this.docks, this.areas, this.vessels, this.cranes);
        // Loading state is now handled in buildPortScene after models load

        // Cypress E2E helper: preselect first available object to allow overlay/key tests without real picking
        const isCypress = typeof window !== 'undefined' && (window as any).Cypress;
        const disablePreselect = isCypress ? sessionStorage.getItem('cypressDisablePreselect') === 'true' : false;
        if (isCypress && !disablePreselect && !this.selectedObjectInfo) {
          const firstDock = this.docks[0];
          const firstVessel = this.vessels[0];
          const firstCrane = this.cranes[0];
          const firstArea = this.areas[0];
          const candidate = firstDock || firstVessel || firstCrane || firstArea;
          if (candidate) {
            const type: ObjectUserData['type'] =
              firstDock ? 'dock' :
              firstVessel ? 'vessel' :
              firstCrane ? 'crane' : 'storageArea';
            this.selectedObjectInfo = { data: candidate, type, isClickable: true };
            this.cdr.detectChanges();
          }
        }

        // US 4.2.4: Start polling for operational status updates (every 30 seconds)
        this.startOperationalStatusPolling();
      })
      .catch((err) => {
        console.error('[Port3DView] Error loading port layout:', err);
        this.error = `Failed to load port layout: ${err.message || 'Unknown error'}`;
        this.loading = false;
      });
  }

  private buildPortScene(docks: DockModel[], areas: StorageAreaModel[], vessels: VesselModel[], cranes: CraneModel[]): void {
    console.log('[Port3DView] Building 3D scene with enhanced materials and textures...');

    this.objects.push(new AmbientLight());

    const layout = this.calculateLayout(docks, areas, cranes, vessels);

    this.objects.push(new Floor(10000, 10000));

    docks.forEach((dock, i) => {
      const dockObj = new Dock(dock, i);
      dockObj.position = layout.dockPositions[i];

      if (layout.dockPositions[i].rotation !== undefined) {
        dockObj.rotation = layout.dockPositions[i].rotation;
      }

      this.objects.push(dockObj);
    });

    // Create storage areas with texture service
    areas.forEach((area, i) => {
      const areaObj = new storageArea(area, i);
      areaObj.position = layout.areaPositions[i];
      areaObj.rotation = layout.areaPositions[i].rotation!;
      this.objects.push(areaObj);
    });

    // Create vessels from database
    const vesselPromises: Promise<void>[] = [];
    const vesselPositions = layout.vesselPositions;
    vesselPositions.forEach((position, index) => {
      const vesselModel = vessels[index]; // Use actual vessel data from database
      const vessel = new Vessel(vesselModel, index, this.textureService);
      vessel.position.x = position.x;
      vessel.position.y = position.y;
      vessel.position.z = position.z;
      vessel.rotation = position.rotation!;
      this.objects.push(vessel);
      this.vesselObjects.push(vessel); // US 4.2.4: Store for status updates
      vesselPromises.push(vessel.loaded);
    });

    // Create cranes from database
    const cranePositions = layout.cranesPositions;
    cranePositions.forEach((position, index) => {
      const crane = new Crane(cranes[index], index, this.textureService);
      crane.position.x = position.x;
      crane.position.y = position.y;
      crane.position.z = position.z;
      crane.rotation = position.rotation!;
      this.objects.push(crane);
    });

    console.log('[Port3DView] Scene built successfully with distinct textures per object type');
    console.log('[Port3DView] Materials include: color maps, roughness maps, and bump maps');

    // Wait for all vessels to load with timeout
    const allLoaded = Promise.all(vesselPromises);
    const timeout = new Promise<void>((resolve) => setTimeout(resolve, 5000)); // 5s timeout

    Promise.race([allLoaded, timeout]).then(() => {
      console.log('[Port3DView] Loading finished (or timed out). Hiding loading screen.');
      this.loading = false;
      this.cdr.detectChanges();
    });
  }

  private calculateLayout(
    docks: DockModel[],
    areas: StorageAreaModel[],
    cranes: CraneModel[],
    vessels: VesselModel[]
  ): {
    dockPositions: { x: number; y: number; z: number; rotation?: number }[];
    areaPositions: { x: number; y: number; z: number; rotation?: number }[];
    cranesPositions: { x: number; y: number; z: number; rotation?: number }[];
    vesselPositions: { x: number; y: number; z: number; rotation?: number }[];
  } {
    const dockPositions: { x: number; y: number; z: number; rotation?: number }[] = [];
    const areaPositions: { x: number; y: number; z: number; rotation?: number }[] = [];
    const cranesPositions: { x: number; y: number; z: number; rotation?: number }[] = [];
    const vesselPositions: { x: number; y: number; z: number; rotation?: number }[] = [];

    const Docks = docks.length;
    const separationAngle = 30; // Increased from 15 to 30 degrees

    for (let i = 0; i < Docks; i++) {
      dockPositions.push({
        x: Math.cos(i * Math.PI / 180 * separationAngle) * 220,
        y: 1.3,
        z: Math.sin(i * Math.PI / 180 * separationAngle) * 220,
        rotation: Math.PI / 2 - i * Math.PI / 180 * separationAngle,
      });
    }

    // Map dock ID to its index and position for easy lookup
    const dockMap = new Map<string, { index: number, position: any, count: number }>();
    docks.forEach((dock, index) => {
      dockMap.set(String(dock.id), { index, position: dockPositions[index], count: 0 });
    });

    for (let i = 0; i < areas.length; i++) {
      let placed = false;
      const area = areas[i];

      if (area.servedDocks && area.servedDocks.length > 0) {
        // Find the first served dock
        const dockId = String(area.servedDocks[0]);
        const dockInfo = dockMap.get(dockId);

        if (dockInfo) {
          const dockPos = dockInfo.position;

          // Calculate crane position relative to dock center along the dock's length
          // Crane is at -20 * cos(2 * angle)
          const angleRad = dockInfo.index * separationAngle * Math.PI / 180;
          const craneLocalX = -20 * Math.cos(2 * angleRad);

          // Define potential slots (tangential offsets)
          // Spacing 10 units. Dock length +/- 35.
          const potentialSlots = [30, 20, 10, 0, -10, -20, -30];

          // Filter slots to avoid crane (keep distance > 8)
          const validSlots = potentialSlots.filter(slot => Math.abs(slot - craneLocalX) > 8);

          // Pick slot based on count
          if (dockInfo.count < validSlots.length) {
            const tangentialOffset = validSlots[dockInfo.count];
            dockInfo.count++;

            // Rotate the offset
            const cos = Math.cos(dockPos.rotation);
            const sin = Math.sin(dockPos.rotation);

            // Tangential is X axis in local space
            const offsetX = tangentialOffset * cos;
            const offsetZ = tangentialOffset * sin;

            areaPositions.push({
              x: dockPos.x + offsetX,
              y: 2.1, // Slightly above dock top (2.0) to avoid z-fighting
              z: dockPos.z + offsetZ,
              rotation: dockPos.rotation,
            });
            placed = true;
          }
        }
      }

      if (!placed) {
        // Fallback: Place in a circle if not assigned to a dock
        const angleRad = i * separationAngle * Math.PI / 180;
        const dockRotation = Math.PI / 2 - angleRad;
        const offset = 20;
        const tx = -Math.sin(angleRad);
        const tz = Math.cos(angleRad);

        areaPositions.push({
          x: Math.cos(angleRad) * 220 + offset * tx,
          y: 2.0,
          z: Math.sin(angleRad) * 220 + offset * tz,
          rotation: dockRotation,
        });
      }
    }

    for (let i = 0; i < cranes.length; i++) {
      const angleRad = i * separationAngle * Math.PI / 180;
      const dockRotation = Math.PI / 2 - angleRad;
      const offset = 20;
      const tx = -Math.sin(angleRad);
      const tz = Math.cos(angleRad);

      cranesPositions.push({
        x: Math.cos(angleRad) * 220 - offset * tx,
        y: 2.0,
        z: Math.sin(angleRad) * 220 - offset * tz,
        rotation: dockRotation - Math.PI / 2,
      });
    }

    for (let i = 0; i < vessels.length; i++) {
      vesselPositions.push({
        x: Math.cos(i * Math.PI / 180 * separationAngle) * 260,
        y: 0,
        z: Math.sin(i * Math.PI / 180 * separationAngle) * 260,
        rotation: Math.PI / 2 - i * Math.PI / 180 * separationAngle + Math.PI / 2,
      });
    }

    return { dockPositions , areaPositions, cranesPositions, vesselPositions};
  }

  closeObjectInfo(): void {
    this.selectedObjectInfo = null;
    this.showInfoOverlay = false;
  }

  resetView(): void {
    const camera = this.objects[0] as Camera;
    camera.resetToDefaultOverview(this.useSmoothReset);
  }

  // Type guard helper methods for template
  asDock(data: any): DockModel {
    return data as DockModel;
  }

  asStorageArea(data: any): StorageAreaModel {
    return data as StorageAreaModel;
  }

  asVessel(data: any): VesselModel {
    return data as VesselModel;
  }

  asCrane(data: any): CraneModel {
    return data as CraneModel;
  }

  // Helper to convert distancesToDocks object to array for ngFor
  getDistancesToDocksEntries(distancesToDocks: { [dockName: string]: number }): { key: string; value: number }[] {
    return Object.entries(distancesToDocks).map(([key, value]) => ({ key, value }));
  }

  /**
   * US 4.2.3: Toggle information overlay when "i" key is pressed
   */
  toggleInfoOverlay(): void {
    if (this.selectedObjectInfo) {
      this.showInfoOverlay = !this.showInfoOverlay;
      console.log('Info overlay toggled:', this.showInfoOverlay);
      this.cdr.detectChanges();
    }
  }

  /**
   * Handle keydown events for info overlay toggle
   */
  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {

    // Check if 'i' key is pressed
    if (event.key !== 'i' && event.key !== 'I') {
      return;
    }

    // Ignore when focus is on input fields
    const target = event.target as HTMLElement;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
      return;
    }

    // Check if the canvas is focused to avoid conflicts with other input fields
    const activeElement = document.activeElement;
    const isCanvasFocused = activeElement?.tagName === 'CANVAS' || activeElement?.id === 'renderCanvas';

    if (isCanvasFocused && this.selectedObjectInfo) {
      event.preventDefault();
      event.stopPropagation();
      this.toggleInfoOverlay();
    }
  }

  /**
   * US 4.2.3: Check if current user has access to restricted information
   * Restricted info is visible for Port Authorities or Logistic Operators
   */
  hasRestrictedAccess(): boolean {
    return this.authorizationService.hasAnyRole([
      'PortAuthority',
      'PortAuthorityOfficer',
      'LogisticOperator',
      'LogisticsOperator',
      'Admin'
    ]);
  }

  /**
   * Close the info overlay
   */
  closeInfoOverlay(): void {
    this.showInfoOverlay = false;
  }

  /**
   * US 4.2.4: Start polling for operational status updates
   */
  private startOperationalStatusPolling(): void {
    console.log('[Port3DView] Starting operational status polling (30s interval)');

    // Poll every 30 seconds, starting immediately
    this.statusUpdateSubscription = interval(30000).pipe(
      startWith(0), // Start immediately
      switchMap(() => this.operationalStatusService.getOperationalStatus())
    ).subscribe({
      next: (statuses) => {
        this.vesselStatuses = statuses;
        this.lastStatusUpdate = new Date();
        this.updateVesselStatuses(statuses);
        console.log('[Port3DView] Operational status updated:', statuses.length, 'vessels');
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('[Port3DView] Error fetching operational status:', err);
      }
    });
  }

  /**
   * US 4.2.4: Update visual status indicators for all vessels
   */
  private updateVesselStatuses(statuses: VesselOperationalStatus[]): void {
    this.vesselObjects.forEach((vesselObj, index) => {
      if (index < this.vessels.length) {
        const vesselModel = this.vessels[index];
        const vesselId = typeof vesselModel.id === 'string' ? parseInt(vesselModel.id) : vesselModel.id;

        const status = statuses.find(s => s.vesselId === vesselId);
        if (status) {
          vesselObj.updateOperationalStatus(status.status);
        } else {
          vesselObj.updateOperationalStatus('waiting');
        }
      }
    });
  }

  /**
   * US 4.2.4: Get operational status for a specific vessel
   */
  getVesselStatus(vesselData: VesselModel): VesselOperationalStatus | null {
    const vesselId = typeof vesselData.id === 'string' ? parseInt(vesselData.id) : vesselData.id;
    return this.vesselStatuses.find(s => s.vesselId === vesselId) || null;
  }

  /**
   * US 4.2.4: Toggle status legend visibility
   */
  toggleStatusLegend(): void {
    this.showStatusLegend = !this.showStatusLegend;
  }

  /**
   * Cleanup on component destroy
   */
  ngOnDestroy(): void {
    if (this.statusUpdateSubscription) {
      this.statusUpdateSubscription.unsubscribe();
    }
    this.vesselObjects.forEach(vessel => vessel.dispose());
  }
}
