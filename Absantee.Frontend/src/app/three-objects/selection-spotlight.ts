import * as THREE from 'three';
import { ThreeObject } from '../three-environment/threeObject';
import { ElementRef } from '@angular/core';

/**
 * Spotlight that follows the camera position and points at the currently selected object.
 * Can be toggled on/off (e.g. only enabled when element count >= 4).
 */
export class SelectionSpotlight implements ThreeObject {
  scene: THREE.Scene;
  cameraUpdater: (camera: THREE.Camera) => void;
  onCameraChanged?: (camera: THREE.Camera) => void;
  onFocus: () => void = () => {};
  onBlur: () => void = () => {};

  private spotlight: THREE.SpotLight;
  private targetPoint: THREE.Vector3 = new THREE.Vector3();
  private hasSelection = false;
  private enabled = true;
  private baseIntensity = 2.2;
  private animationEnabled = true;
  private lerpFactor = 0.25;

  start(scene: THREE.Scene, _canvas: ElementRef<HTMLCanvasElement>): void {
    this.scene = scene;

    this.spotlight = new THREE.SpotLight(0xffffff, 0);
    this.spotlight.angle = Math.PI / 9;
    this.spotlight.penumbra = 0.5;
    this.spotlight.decay = 1.15;
    this.spotlight.distance = 900;
    this.spotlight.castShadow = true;

    this.scene.add(this.spotlight);
    this.scene.add(this.spotlight.target);

    // Keep the light glued to the camera whenever it moves
    this.onCameraChanged = (camera: THREE.Camera) => {
      if (!camera) return;
      const camPos = new THREE.Vector3();
      camera.getWorldPosition(camPos);
      this.spotlight.position.copy(camPos);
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
   * Update the current selection target. Passing null will disable the spotlight.
   */
  setSelectedObject(object: THREE.Object3D | null): void {
    if (!object) {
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
  }

  private forceTargetPosition(): void {
    this.spotlight.target.position.copy(this.targetPoint);
    this.spotlight.target.updateMatrixWorld();
  }
}
