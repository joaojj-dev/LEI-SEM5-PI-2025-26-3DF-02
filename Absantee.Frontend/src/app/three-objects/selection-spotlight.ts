import * as THREE from 'three';
import { ThreeObject } from '../three-environment/threeObject';
import { ElementRef } from '@angular/core';

/**
 * Spotlight that follows the camera position and points at the currently selected object.
 */
export class SelectionSpotlight implements ThreeObject {
  scene: THREE.Scene;
  cameraUpdater: (camera: THREE.Camera) => void;
  onCameraChanged?: (camera: THREE.Camera) => void;
  onFocus: () => void = () => {};
  onBlur: () => void = () => {};

  private spotlight: THREE.SpotLight;
  private pointLight: THREE.PointLight;
  private targetPoint: THREE.Vector3 = new THREE.Vector3();
  private hasSelection = false;
  private enabled = true;
  private baseIntensity = 150.0;
  private animationEnabled = true;
  private lerpFactor = 0.25;
  private helper?: THREE.SpotLightHelper;

  start(scene: THREE.Scene, _canvas: ElementRef<HTMLCanvasElement>): void {
    this.scene = scene;

    this.spotlight = new THREE.SpotLight(0xffffff, this.baseIntensity);
    this.spotlight.angle = Math.PI / 4;
    this.spotlight.penumbra = 0.4;
    this.spotlight.decay = 1.0;
    this.spotlight.distance = 2000;

    this.spotlight.castShadow = true;
    this.spotlight.shadow.mapSize.width = 2048;
    this.spotlight.shadow.mapSize.height = 2048;
    this.spotlight.shadow.camera.near = 1;
    this.spotlight.shadow.camera.far = 1000;
    this.spotlight.shadow.camera.fov = 50;
    this.spotlight.shadow.bias = -0.0001;
    this.spotlight.shadow.normalBias = 0.02;

    this.scene.add(this.spotlight);
    this.scene.add(this.spotlight.target);

    this.pointLight = new THREE.PointLight(0xffffff, 100, 200);
    this.pointLight.castShadow = false;
    this.scene.add(this.pointLight);

    console.log('[SelectionSpotlight] Spotlight initialized:', {
      intensity: this.baseIntensity,
      angle: this.spotlight.angle,
      penumbra: this.spotlight.penumbra,
      decay: this.spotlight.decay,
      distance: this.spotlight.distance
    });

    // Keep the light glued to the camera whenever it moves
    this.onCameraChanged = (camera: THREE.Camera) => {
      if (!camera) return;
      const camPos = new THREE.Vector3();
      camera.getWorldPosition(camPos);
      this.spotlight.position.copy(camPos);

      // Update helper if it exists
      if (this.helper) {
        this.helper.update();
      }
    };
  }

  /**
   * Enable/disable the spotlight feature (e.g. only enable when there are >=4 elements).
   */
  setEnabled(active: boolean): void {
    this.enabled = active;
    this.updateVisibility();
  }

  /**
   * Clear the selection (called when camera moves)
   */
  clearSelection(): void {
    console.log('[SelectionSpotlight] Clearing selection due to camera movement');
    this.hasSelection = false;
    this.updateVisibility();
  }

  /**
   * Update the current selection target. Passing null will disable the spotlight.
   */
  setSelectedObject(object: THREE.Object3D | null): void {
    if (!object) {
      console.log('[SelectionSpotlight] Clearing selection');
      this.hasSelection = false;
      this.updateVisibility();
      return;
    }

    const bounds = new THREE.Box3().setFromObject(object);
    const center = new THREE.Vector3();
    if (!bounds.isEmpty()) {
      bounds.getCenter(center);
    } else {
      // Fall back to object position if bounding box is empty
      center.copy(object.getWorldPosition(new THREE.Vector3()));
    }

    console.log('[SelectionSpotlight] Setting target to:', center, 'for object:', object.name || object.type);
    console.log('[SelectionSpotlight] Current spotlight position:', this.spotlight.position);
    console.log('[SelectionSpotlight] New target position:', center);
    this.targetPoint.copy(center);
    this.hasSelection = true;
    this.updateTarget();
    this.updateVisibility();

    if (!this.animationEnabled) {
      this.forceTargetPosition();
    }
  }

  update(_delta: number): void {
    // Smoothly move the light target toward the selected point
    if (this.spotlight && this.hasSelection) {
      if (this.animationEnabled) {
        this.spotlight.target.position.lerp(this.targetPoint, this.lerpFactor);
        this.pointLight.position.lerp(this.targetPoint, this.lerpFactor);
      } else {
        this.forceTargetPosition();
      }
      this.spotlight.target.updateMatrixWorld();
    }
  }

  keyboardEvent(_event: KeyboardEvent): void {}
  mouseEvent(_event: MouseEvent): void {}
  mouseUp(_event: MouseEvent): void {}
  mouseDown(_event: MouseEvent): void {}
  sizeUpdate(_newSize: { width: number; height: number }): void {}

  configureAnimation(config: { enabled?: boolean; lerpFactor?: number }): void {
    if (config.enabled !== undefined) {
      this.animationEnabled = config.enabled;
    }
    if (config.lerpFactor !== undefined) {
      this.lerpFactor = config.lerpFactor;
    }
  }

  private updateTarget(): void {
    if (!this.spotlight) return;
    this.spotlight.target.position.copy(this.targetPoint);
    this.spotlight.target.updateMatrixWorld();
  }

  private updateVisibility(): void {
    if (!this.spotlight) return;
    const active = this.enabled && this.hasSelection;
    this.spotlight.intensity = active ? this.baseIntensity : 0;
    this.pointLight.intensity = active ? 50 : 0;
    console.log('[SelectionSpotlight] Visibility updated - enabled:', this.enabled, 'hasSelection:', this.hasSelection, 'spotlight:', this.spotlight.intensity, 'pointLight:', this.pointLight.intensity);
  }

  private forceTargetPosition(): void {
    this.spotlight.target.position.copy(this.targetPoint);
    this.spotlight.target.updateMatrixWorld();
    this.pointLight.position.copy(this.targetPoint);
  }
}
