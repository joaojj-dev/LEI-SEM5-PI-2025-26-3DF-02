import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThreeEnvironment } from '../three-environment/three-environment';
import { Dock } from '../three-objects/dock';
import { storageArea } from '../three-objects/storageArea';
import { Vessel } from '../three-objects/vessel';
import { Crane } from '../three-objects/crane';
import { AmbientLight } from '../three-objects/ambientLight';
import { PortLayoutService } from '../services/port-layout.service';
import { TextureConfigService } from '../services/texture-config.service';
import { Floor } from '../three-objects/floor';
import * as THREE from 'three';

@Component({
  selector: 'app-port-3d-view',
  standalone: true,
  imports: [CommonModule, ThreeEnvironment],
  template: `
    <div style="padding: 20px;">
      <h2>Port 3D Visualization with Enhanced Textures</h2>
      <p style="color: #666; font-size: 0.9em;">
        Different port elements are rendered with distinct materials and textures for easy identification
      </p>

      <div *ngIf="loading" style="padding: 20px; text-align: center;">
        <div style="margin-bottom: 10px;">Loading port layout and textures...</div>
        <div style="font-size: 0.85em; color: #666;">
          Applying procedural textures with color and roughness maps
        </div>
      </div>

      <div *ngIf="error" style="padding: 20px; background: #fee; border: 1px solid #c00; border-radius: 4px;">
        <h3>Error loading port layout</h3>
        <p>{{ error }}</p>
        <button (click)="retryLoad()" style="padding: 8px 16px; cursor: pointer;">Retry</button>
      </div>

      <div *ngIf="!loading && !error">
        <div style="margin-bottom: 10px; padding: 10px; background: #f0f0f0; border-radius: 4px;">
          <strong>Scene loaded:</strong> {{ docks.length }} docks, {{ areas.length }} storage areas, {{ vessels.length }} vessels, {{ cranes.length }} cranes
          <div style="margin-top: 5px; font-size: 0.85em; color: #666;">
            ✓ Each object type has distinct textures and materials
            <br>✓ Procedural textures include color maps and roughness/bump maps
            <br>✓ Materials retrieved from backend as JSON configuration
          </div>
        </div>
        <app-three-environment [size]="canvasSize" [objects]="objects"></app-three-environment>
      </div>
    </div>
  `
})
export class Port3DViewComponent implements OnInit {
  canvasSize = { width: 0, height: 0 };
  objects: any[] = [];
  loading = true;
  error: string | null = null;

  docks: any[] = [];
  areas: any[] = [];
  vessels: any[] = [];
  cranes: any[] = [];

  constructor(
    private portLayoutService: PortLayoutService,
    private textureService: TextureConfigService
  ) {}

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
      this.portLayoutService.getStorageAreas().toPromise()
    ])
      .then(([docks, areas]) => {
        console.log('[Port3DView] Docks loaded:', docks);
        console.log('[Port3DView] Storage areas loaded:', areas);

        this.docks = docks || [];
        this.areas = areas || [];

        this.buildPortScene(this.docks, this.areas);
        this.loading = false;
      })
      .catch((err) => {
        console.error('[Port3DView] Error loading port layout:', err);
        this.error = `Failed to load docks: ${err.message || 'Unknown error'}`;
        this.loading = false;
      });
  }

  private buildPortScene(docks: any[], areas: any[]): void {
    console.log('[Port3DView] Building 3D scene with enhanced materials and textures...');

    this.objects = [];

    // Add lighting
    this.objects.push(new AmbientLight());

    const layout = this.calculateLayout(docks, areas);

    // Add floor
    this.objects.push(new Floor(150, 150));

    // Create docks with texture service
    docks.forEach((dock, i) => {
      const dockObj = new Dock(dock, i, this.textureService);
      dockObj.position = layout.dockPositions[i];

      if (layout.dockPositions[i].rotation !== undefined) {
        dockObj.rotation = layout.dockPositions[i].rotation;
      }

      this.objects.push(dockObj);
    });

    // Create storage areas with texture service
    areas.forEach((area, i) => {
      const areaObj = new storageArea(area, i, this.textureService);
      areaObj.position = layout.areaPositions[i];
      this.objects.push(areaObj);
    });

    // Create vessels (demonstration - 3 vessels at different docks)
    // Note: Vessels use simple materials without async loading for compatibility
    this.vessels = this.createDemoVessels(docks, layout);
    this.vessels.forEach(vesselData => {
      const vessel = new Vessel(vesselData.data, vesselData.index, this.textureService);
      vessel.position = vesselData.position;
      vessel.rotation = vesselData.rotation;
      this.objects.push(vessel);
    });

    // Create cranes (demonstration - 2 cranes near storage areas)
    // Note: Cranes use simple materials without async loading for compatibility
    this.cranes = this.createDemoCranes();
    this.cranes.forEach(craneData => {
      const crane = new Crane(craneData.data, craneData.index, this.textureService);
      crane.position = craneData.position;
      crane.rotation = craneData.rotation;
      this.objects.push(crane);
    });

    this.addCamera();

    console.log('[Port3DView] Scene built successfully with distinct textures per object type');
    console.log('[Port3DView] Materials include: color maps, roughness maps, and bump maps');
    console.log(`[Port3DView] Objects: ${docks.length} docks, ${areas.length} storage areas, ${this.vessels.length} vessels, ${this.cranes.length} cranes`);
  }

  private createDemoVessels(docks: any[], layout: any): any[] {
    const vessels = [];
    const vesselTypes = ['cargo', 'tanker', 'container'];

    // Add 3 vessels at different dock positions
    for (let i = 0; i < Math.min(3, docks.length); i++) {
      const dockPos = layout.dockPositions[i];
      const vesselType = vesselTypes[i % vesselTypes.length];

      vessels.push({
        data: {
          id: i + 1,
          name: `${vesselType.charAt(0).toUpperCase() + vesselType.slice(1)} Ship ${i + 1}`,
          type: vesselType
        },
        index: i,
        position: {
          x: dockPos.x + (dockPos.rotation === Math.PI / 2 ? -8 : 8),
          y: 0,
          z: dockPos.z
        },
        rotation: dockPos.rotation || 0
      });
    }

    return vessels;
  }

  private createDemoCranes(): any[] {
    const cranes = [];

    // Add 2 cranes at strategic positions
    cranes.push({
      data: { id: 1, name: 'Crane 1' },
      index: 0,
      position: { x: -20, y: 0, z: -30 },
      rotation: Math.PI / 4
    });

    cranes.push({
      data: { id: 2, name: 'Crane 2' },
      index: 1,
      position: { x: 20, y: 0, z: 25 },
      rotation: -Math.PI / 4
    });

    return cranes;
  }

  private calculateLayout(docks: any[], areas: any[]): any {
    const dockSpacing = 15;
    const areaSpacing = 15;
    const dockToAreaDistance = 35;

    const dockPositions: { x: number; y: number; z: number; rotation?: number }[] = [];
    const areaPositions: { x: number; y: number; z: number }[] = [];

    const leftDocks = Math.ceil(docks.length / 2);
    const rightDocks = docks.length - leftDocks;

    for (let i = 0; i < leftDocks; i++) {
      dockPositions.push({
        x: -dockToAreaDistance,
        y: 0,
        z: i * dockSpacing - (leftDocks * dockSpacing) / 2,
        rotation: Math.PI / 2
      });
    }

    for (let i = 0; i < rightDocks; i++) {
      dockPositions.push({
        x: dockToAreaDistance,
        y: 0,
        z: i * dockSpacing - (rightDocks * dockSpacing) / 2,
        rotation: -Math.PI / 2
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

  private addCamera(): void {
    const camera = {
      camera: null as THREE.OrthographicCamera | null,

      start: (scene: THREE.Scene) => {
        const aspect = this.canvasSize.width / this.canvasSize.height;
        const frustumSize = 80;

        camera.camera = new THREE.OrthographicCamera(
          (-frustumSize * aspect) / 2,
          (frustumSize * aspect) / 2,
          frustumSize / 2,
          -frustumSize / 2,
          0.1,
          1000
        );

        camera.camera.position.set(70, 70, 70);
        camera.camera.lookAt(0, 0, 0);

        if (camera.cameraUpdater) {
          camera.cameraUpdater(camera.camera);
        }
      },

      cameraUpdater: null as ((camera: THREE.Camera) => void) | null,
      scene: null as THREE.Scene | null,
      update: () => {},
      keyboardEvent: () => {},
      mouseEvent: () => {},
      mouseDown: () => {},
      mouseUp: () => {},
      onFocus: () => {},
      onBlur: () => {},

      sizeUpdate: (newSize: { width: number; height: number }) => {
        if (!camera.camera) return;

        const aspect = newSize.width / newSize.height;
        const frustumSize = 80;

        camera.camera.left = (-frustumSize * aspect) / 2;
        camera.camera.right = (frustumSize * aspect) / 2;
        camera.camera.top = frustumSize / 2;
        camera.camera.bottom = -frustumSize / 2;
        camera.camera.updateProjectionMatrix();
      }
    };

    this.objects.push(camera as any);
  }
}
