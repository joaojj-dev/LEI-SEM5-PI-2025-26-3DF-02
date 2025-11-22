import { Component, OnInit } from '@angular/core';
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

@Component({
  selector: 'app-port-3d-view',
  standalone: true,
  imports: [CommonModule, ThreeEnvironment],
  template: `
    <div style="padding: 20px;">
      <h2>Port 3D Visualization</h2>

      <div *ngIf="loading" style="padding: 20px; text-align: center;">
        Loading port layout...
      </div>

      <div *ngIf="error" style="padding: 20px; background: #fee; border: 1px solid #c00; border-radius: 4px;">
        <h3>Error loading port layout</h3>
        <p>{{ error }}</p>
        <button (click)="retryLoad()" style="padding: 8px 16px; cursor: pointer;">Retry</button>
      </div>

      <div *ngIf="!loading && !error">
        <div style="margin-bottom: 10px;">
          <strong>Loaded:</strong> {{ docks.length }} docks, {{ areas.length }} storage areas
        </div>
        <app-three-environment [size]="canvasSize" [objects]="objects"></app-three-environment>
      </div>
    </div>
  `
})
export class Port3DViewComponent implements OnInit {
  canvasSize = { width: 0, height: 0 };
  objects: any[] = [new Camera(), new Sky(), new Land()];
  loading = true;
  error: string | null = null;

  docks: any[] = [];
  areas: any[] = [];
  vessels: any[] = [];
  cranes: any[] = [];

  constructor(private portLayoutService: PortLayoutService,
              private textureService: TextureConfigService) {}

  ngOnInit(): void {
    this.updateCanvasSize();
    window.addEventListener('resize', () => this.updateCanvasSize());

    console.log('[Port3DView] Initializing with canvas size:', this.canvasSize);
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

        if (this.vessels.length === 0) {
          console.warn('[Port3DView] ⚠️ No vessels found in database. Create vessels via /admin/vessels to see them in 3D view.');
        }
        if (this.cranes.length === 0) {
          console.warn('[Port3DView] ⚠️ No cranes (kind=FixedCrane) found in database. Create FixedCrane resources via /admin/physical-resources to see them in 3D view.');
        }

        this.buildPortScene(this.docks, this.areas, this.vessels, this.cranes);
        this.loading = false;
      })
      .catch((err) => {
        console.error('[Port3DView] Error loading port layout:', err);
        this.error = `Failed to load port layout: ${err.message || 'Unknown error'}`;
        this.loading = false;
      });
  }

  private buildPortScene(docks: any[], areas: any[], vessels: any[], cranes: any[]): void {
    console.log('[Port3DView] Building 3D scene with enhanced materials and textures...');

    // Add lighting
    this.objects.push(new AmbientLight());

    const layout = this.calculateLayout(docks, areas);

    // Add floor
    this.objects.push(new Floor(2000, 2000));

    // Create docks with texture service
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
      this.objects.push(areaObj);
    });

    // Create vessels from database
    const vesselPositions = this.calculateVesselPositions(vessels, docks, layout);
    vesselPositions.forEach((vesselData, index) => {
      const vessel = new Vessel(vesselData.data, index, this.textureService);
      vessel.position = vesselData.position;
      vessel.rotation = vesselData.rotation;
      this.objects.push(vessel);
    });

    // Create cranes from database
    const cranePositions = this.calculateCranePositions(cranes, areas, layout);
    cranePositions.forEach((craneData, index) => {
      const crane = new Crane(craneData.data, index, this.textureService);
      crane.position = craneData.position;
      crane.rotation = craneData.rotation;
      this.objects.push(crane);
    });

    console.log('[Port3DView] Scene built successfully with distinct textures per object type');
    console.log('[Port3DView] Materials include: color maps, roughness maps, and bump maps');
  }

  private calculateVesselPositions(vessels: any[], docks: any[], layout: any): any[] {
    const vesselPositions: any[] = [];
    const vesselTypes = ['cargo', 'tanker', 'container'];

    // Position vessels at available docks
    vessels.forEach((vessel, i) => {
      if (i >= docks.length) return; // Skip if more vessels than docks

      const dockPos = layout.dockPositions[i];
      const vesselType = vessel.type?.toLowerCase() || vesselTypes[i % vesselTypes.length];

      let position, rotation;
      switch(vesselType) {
        case 'cargo':
          position = {
            x: dockPos.x * 1.3,
            y: dockPos.y - 8,
            z: dockPos.z * 1.3
          };
          rotation = dockPos.rotation + Math.PI / 2;
          break;
        case 'tanker':
          position = {
            x: dockPos.x * 1.3,
            y: dockPos.y - 1,
            z: dockPos.z * 1.3
          };
          rotation = dockPos.rotation;
          break;
        case 'container':
        default:
          position = {
            x: dockPos.x * 1.3,
            y: dockPos.y - 8,
            z: dockPos.z * 1.3
          };
          rotation = dockPos.rotation + Math.PI / 2;
          break;
      }

      vesselPositions.push({
        data: {
          id: vessel.id,
          name: vessel.name,
          type: vesselType,
          imoNumber: vessel.imoNumber,
          operator: vessel.operator
        },
        index: i,
        position,
        rotation
      });
    });

    return vesselPositions;
  }

  private calculateCranePositions(cranes: any[], areas: any[], layout: any): any[] {
    const cranePositions: any[] = [];

    // Position cranes near storage areas or at strategic positions
    cranes.forEach((crane, i) => {
      let position, rotation;

      if (i < areas.length && layout.areaPositions[i]) {
        // Position near storage area
        const areaPos = layout.areaPositions[i];
        position = {
          x: areaPos.x + 10,
          y: 0,
          z: areaPos.z + 5
        };
        rotation = Math.PI / 4;
      } else {
        // Use default strategic positions
        const angle = (i * Math.PI * 2) / Math.max(cranes.length, 4);
        position = {
          x: Math.cos(angle) * 30,
          y: 0,
          z: Math.sin(angle) * 30
        };
        rotation = angle;
      }

      cranePositions.push({
        data: {
          id: crane.id,
          name: crane.name || crane.code,
          code: crane.code,
          capacity: crane.capacity,
          status: crane.status
        },
        index: i,
        position,
        rotation
      });
    });

    return cranePositions;
  }

  private calculateLayout(docks: any[], areas: any[]): any {
    const areaSpacing = 15;

    const dockPositions: { x: number; y: number; z: number; rotation?: number }[] = [];
    const areaPositions: { x: number; y: number; z: number }[] = [];

    const Docks = docks.length;

    for (let i = 0; i < Docks; i++) {
      dockPositions.push({
        x: Math.cos(i * Math.PI / 180 * 15) * 82,
        y: 1.5,
        z: Math.sin(i * Math.PI / 180 * 15) * 82,
        rotation: Math.PI / 2 - i * Math.PI / 180 * 15,
      });
    }

    const areasPerRow = Math.ceil(Math.sqrt(areas.length));
    areas.forEach((area, i) => {
      const row = Math.floor(i / areasPerRow);
      const col = i % areasPerRow;

      areaPositions.push({
        x: col * areaSpacing - (areasPerRow * areaSpacing) / 2,
        y: 0,
        z: row * areaSpacing - (Math.ceil(areas.length / areasPerRow) * areaSpacing) / 2
      });
    });

    return { dockPositions, areaPositions };
  }
}
