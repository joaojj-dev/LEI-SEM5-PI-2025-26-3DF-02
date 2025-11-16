import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThreeEnvironment } from '../three-environment/three-environment';
import { Dock } from '../three-objects/dock';
import { storageArea } from '../three-objects/storageArea';
import { AmbientLight } from '../three-objects/ambientLight';
import { PortLayoutService } from '../services/port-layout.service';
import * as THREE from 'three';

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
  canvasSize = { width: 1200, height: 800 };
  objects: any[] = [];
  loading = true;
  error: string | null = null;

  docks: any[] = [];
  areas: any[] = [];

  constructor(private portLayoutService: PortLayoutService) {}

  ngOnInit(): void {
    this.loadPortLayout();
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
    console.log('[Port3DView] Building 3D scene...');

    this.objects = [];

    // ✅ Adicionar luzes
    this.objects.push(new AmbientLight());

    // ✅ Calcular layout automático
    const layout = this.calculateLayout(docks, areas);

    // ✅ Criar docas com posições calculadas
    docks.forEach((dock, i) => {
      const dockObj = new Dock(dock, i);
      dockObj.position = layout.dockPositions[i];
      this.objects.push(dockObj);
    });

    // ✅ Criar storage areas com posições calculadas
    areas.forEach((area, i) => {
      const areaObj = new storageArea(area, i);
      areaObj.position = layout.areaPositions[i];
      this.objects.push(areaObj);
    });

    // ✅ Adicionar câmera isométrica
    this.addCamera();

    console.log('[Port3DView] Scene built successfully');
  }

  // ✅ ALGORITMO DE LAYOUT SEM COLISÕES
  private calculateLayout(docks: any[], areas: any[]): any {
    const dockSpacing = 20; // Espaçamento entre docas
    const areaSpacing = 15; // Espaçamento entre storage areas
    const dockToAreaDistance = 30; // Distância entre linha de docas e grid de areas

    const dockPositions: { x: number; y: number; z: number }[] = [];
    const areaPositions: { x: number; y: number; z: number }[] = [];

    // ✅ Docas em linha horizontal (eixo X)
    docks.forEach((dock, i) => {
      dockPositions.push({
        x: i * dockSpacing - (docks.length * dockSpacing) / 2,
        y: 0,
        z: 0
      });
    });

    // ✅ Storage areas em grid atrás das docas (eixo Z negativo)
    const areasPerRow = Math.ceil(Math.sqrt(areas.length));
    areas.forEach((area, i) => {
      const row = Math.floor(i / areasPerRow);
      const col = i % areasPerRow;

      areaPositions.push({
        x: col * areaSpacing - (areasPerRow * areaSpacing) / 2,
        y: 0,
        z: -dockToAreaDistance - row * areaSpacing
      });
    });

    return { dockPositions, areaPositions };
  }

  // ✅ Câmara ortográfica isométrica
  private addCamera(): void {
    const camera = {
      scene: null as any,
      cameraUpdater: null as any,
      camera: null as THREE.OrthographicCamera | null,

      start: (scene: THREE.Scene) => {
        camera.scene = scene;

        const aspect = this.canvasSize.width / this.canvasSize.height;
        const frustumSize = 50;

        camera.camera = new THREE.OrthographicCamera(
          (-frustumSize * aspect) / 2,
          (frustumSize * aspect) / 2,
          frustumSize / 2,
          -frustumSize / 2,
          0.1,
          1000
        );

        // ✅ Posição isométrica
        camera.camera.position.set(40, 40, 40);
        camera.camera.lookAt(0, 0, 0);

        camera.cameraUpdater(camera.camera);
      },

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
        const frustumSize = 50;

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
