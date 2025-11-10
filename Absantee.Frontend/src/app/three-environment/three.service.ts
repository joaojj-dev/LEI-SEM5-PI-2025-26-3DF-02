import { ElementRef, Injectable, NgZone, OnDestroy } from '@angular/core';
import * as THREE from 'three';

@Injectable({ providedIn: 'root' })
export class EngineService implements OnDestroy {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private camera: THREE.PerspectiveCamera;
  private scene: THREE.Scene;
  private updateFunc: ((delta: number) => void) | null = null;

  private clock : THREE.Clock;
  private frameId: number;

  public constructor(private ngZone: NgZone) {
  }

  public ngOnDestroy(): void {
    if (this.frameId != null) {
      cancelAnimationFrame(this.frameId);
    }
    if (this.renderer != null) {
      this.renderer.dispose();
    }
  }

  public createScene(canvas: ElementRef<HTMLCanvasElement>): void {
    this.canvas = canvas.nativeElement;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: true
    });
    this.renderer.setSize(this.canvas.width, this.canvas.height);

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(
      75, this.canvas.width / this.canvas.height, 0.1, 1000
    );
    this.camera.position.y = 1.5;
    this.camera.position.z = 1.5;
    this.camera.lookAt(new THREE.Vector3(0, 0, 0));
    this.scene.add(this.camera);
    this.clock = new THREE.Clock();
  }

  public animate(): void {
    this.ngZone.runOutsideAngular(() => {
      if (document.readyState !== 'loading') {
        this.render();
      } else {
        window.addEventListener('DOMContentLoaded', () => {
          this.render();
        });
      }

      window.addEventListener('resize', () => {
        this.resize();
      });
    });
  }

  public render(): void {
    this.frameId = requestAnimationFrame(() => {
      this.render();
    });

    if (this.updateFunc !== null) {
      this.updateFunc(this.clock.getDelta());
    }

    this.renderer.render(this.scene, this.camera);
  };

  public resize(): void {
    const width = window.innerWidth;
    const height = window.innerHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height);
  }

  public getCamera() : THREE.PerspectiveCamera {
    return this.camera;
  }

  public getScene() : THREE.Scene {
    return this.scene;
  }

  public setUpdate(func: (delta: number) => void, ctx?: any): void {
    this.updateFunc = ctx ? func.bind(ctx) : func;
  }

}
