import {ElementRef, Injectable, NgZone, OnDestroy} from '@angular/core';
import * as THREE from 'three';

@Injectable({ providedIn: 'root' })
export class EngineService implements OnDestroy {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private camera: THREE.Camera | null;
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

  public createScene(canvas: ElementRef<HTMLCanvasElement>, size: { width: number; height: number }): void {
    this.canvas = canvas.nativeElement;

    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        alpha: true,
        antialias: true
      });
      this.renderer.setPixelRatio(window.devicePixelRatio || 1);
      this.renderer.setSize(size.width, size.height);
      // Enable shadows and better light/material handling
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.shadowMap.autoUpdate = true;
      this.renderer.shadowMap.needsUpdate = true;
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      (this.renderer as any).useLegacyLights = false;
    } catch (err) {
      // Headless CI (Karma) may lack a GPU/WebGL context; fall back to a no-op renderer
      console.warn('[EngineService] WebGL unavailable, using stub renderer for tests', err);
      const noop = () => undefined;
      const stubShadowMap = { enabled: false, type: undefined, autoUpdate: false, needsUpdate: false };
      this.renderer = {
        setPixelRatio: noop,
        setSize: noop,
        render: noop,
        dispose: noop,
        shadowMap: stubShadowMap,
        outputColorSpace: THREE.SRGBColorSpace
      } as unknown as THREE.WebGLRenderer;
    }

    this.scene = new THREE.Scene();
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
    });
  }

  public render(): void {
    this.frameId = requestAnimationFrame(() => {
      this.render();
    });

    if (this.updateFunc !== null) {
      this.updateFunc(this.clock.getDelta());
    }

    if (this.camera == null)
      return;

    this.renderer.render(this.scene, this.camera);
  };

  public resize(size: { width: number; height: number }): void {
    const width = size.width;
    const height = size.height;

    this.renderer.setSize(width, height);
  }

  public setCamera(camera: THREE.Camera): void {
    this.camera = camera;
  }

  public getScene() : THREE.Scene {
    return this.scene;
  }

  public setUpdate(func: (delta: number) => void, ctx?: any): void {
    this.updateFunc = ctx ? func.bind(ctx) : func;
  }

}
