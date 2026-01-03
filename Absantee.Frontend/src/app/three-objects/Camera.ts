import * as THREE from 'three';
import { ThreeObject } from '../three-environment/threeObject';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import {ElementRef} from '@angular/core';
import { ObjectUserData } from '../models/port-layout.models';

export class Camera implements ThreeObject {
  scene: THREE.Scene;
  cameraUpdater : ((camera: THREE.Camera) => void);
  onObjectClicked?: (userData: ObjectUserData) => void;
  onObjectSelected?: (selected: THREE.Object3D, hitPoint: THREE.Vector3) => void;
  onCameraMove?: () => void; // Callback when camera moves via keyboard or mouse

  canvas: HTMLCanvasElement;
  pointer: PointerLockControls;
  center : THREE.Vector3 = new THREE.Vector3(0,0,0);

  camera: THREE.PerspectiveCamera;

  controls: { forward: boolean; backward: boolean; left: boolean; right: boolean; flyUp: boolean; flyDown: boolean, orbit: boolean, mouseDown: boolean} = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    flyUp: false,
    flyDown: false,
    orbit: false,
    mouseDown: false
  };

  mouseState: {locked:boolean, rayCaster: THREE.Raycaster, pitch: number, yaw: number} = {
    locked: false,
    rayCaster: new THREE.Raycaster(),
    pitch: -0.25,
    yaw: 0.0
  }

  animationState: {
    isAnimating: boolean;
    startPosition: THREE.Vector3;
    targetPosition: THREE.Vector3;
    startCenter: THREE.Vector3;
    targetCenter: THREE.Vector3;
    progress: number;
  } = {
    isAnimating: false,
    startPosition: new THREE.Vector3(),
    targetPosition: new THREE.Vector3(),
    startCenter: new THREE.Vector3(),
    targetCenter: new THREE.Vector3(),
    progress: 0
  };

  constants: {cameraSpeed: number, mouseSensitivity: number, defaultCameraDistance: number} = {
    cameraSpeed: 10,
    mouseSensitivity: 0.002,
    defaultCameraDistance: 450.0
  };

  variables: {size: {width: number; height: number}, cameraDistance: number} = {
    size: {width: 0, height: 0},
    cameraDistance: 450.0
  };

  defaultOverview = {
    position: new THREE.Vector3(400, 300, 400),
    target: new THREE.Vector3(0, 0, 0)
  };

  smoothResetEnabled = true;
  private animationConfig = {
    durationSeconds: 1.0,
    easing: 'easeInOutCubic' as 'easeInOutCubic' | 'linear',
    selectionAnimationEnabled: true
  };

  private focusedObject: THREE.Object3D | null = null;

  constructor(orbit : boolean) {
    this.controls.orbit = orbit;
  }

  start(scene : THREE.Scene, canvas: ElementRef<HTMLCanvasElement>): void {
    this.scene = scene;
    this.canvas = canvas.nativeElement;

    this.canvas.addEventListener("click", async () => {
      if (!this.controls.orbit) {
        await this.canvas.requestPointerLock();
      }
    });

    this.camera = new THREE.PerspectiveCamera(75, this.variables.size.width / this.variables.size.height, 0.1, 10000);

    this.pointer = new PointerLockControls(this.camera, canvas.nativeElement.parentElement);

    if (this.controls.orbit) {
      let pos = this.center.clone();

      pos.x += this.variables.cameraDistance * Math.cos(this.mouseState.yaw) * Math.cos(this.mouseState.pitch);
      pos.y += this.variables.cameraDistance * -1.0 * Math.sin(this.mouseState.pitch);
      pos.z += this.variables.cameraDistance * Math.sin(this.mouseState.yaw) * Math.cos(this.mouseState.pitch);

      this.camera.position.set(pos.x, pos.y, pos.z);

      this.camera.lookAt(this.center);
    } else {
      let pos = this.camera.position.clone();

      pos.x += Math.cos(this.mouseState.yaw) * Math.cos(this.mouseState.pitch);
      pos.y += -1.0 * Math.sin(this.mouseState.pitch);
      pos.z += Math.sin(this.mouseState.yaw) * Math.cos(this.mouseState.pitch);

      this.camera.lookAt(pos);
    }
    this.camera.updateProjectionMatrix();

    this.cameraUpdater(this.camera);
  }

  update(delta: number): void {
    const hasInput = this.hasActiveInput();

    // Handle smooth camera animation
    if (this.animationState.isAnimating) {
      if (hasInput) {
        // Cancel animation if the user provides input
        this.animationState.isAnimating = false;
      } else {
        const duration = Math.max(this.animationConfig.durationSeconds, 0.0001);
        this.animationState.progress += delta / duration;

        if (this.animationState.progress >= 1.0) {
          // Animation complete
          this.animationState.progress = 1.0;
          this.animationState.isAnimating = false;
        }

        // Use easing for smoother motion
        const t = this.getEasingValue(this.animationState.progress);

        // Interpolate position
        this.camera.position.lerpVectors(
          this.animationState.startPosition,
          this.animationState.targetPosition,
          t
        );

        this.center.lerpVectors(
          this.animationState.startCenter,
          this.animationState.targetCenter,
          t
        );

        this.camera.lookAt(this.center);
        this.cameraUpdater(this.camera);

        return;
      }
    }

    if (this.controls.forward) {
      const direction = new THREE.Vector3();
      this.camera.getWorldDirection(direction);
      direction.normalize();
      direction.multiplyScalar(this.constants.cameraSpeed * delta);
      this.camera.position.add(direction);
    }
    if (this.controls.backward) {
      const direction = new THREE.Vector3();
      this.camera.getWorldDirection(direction);
      direction.normalize();
      direction.multiplyScalar(-1 * this.constants.cameraSpeed * delta);
      this.camera.position.add(direction);
    }
    if (this.controls.left) {
      const direction = new THREE.Vector3();
      this.camera.getWorldDirection(direction);
      direction.normalize();
      const left = new THREE.Vector3().crossVectors(this.camera.up, direction).normalize();
      left.multiplyScalar(this.constants.cameraSpeed * delta);
      this.camera.position.add(left);
    }
    if (this.controls.right) {
      const direction = new THREE.Vector3();
      this.camera.getWorldDirection(direction);
      direction.normalize();
      const right = new THREE.Vector3().crossVectors(direction, this.camera.up).normalize();
      right.multiplyScalar(this.constants.cameraSpeed * delta);
      this.camera.position.add(right);
    }
    if (this.controls.flyUp) {
      const up = new THREE.Vector3().copy(this.camera.up).normalize();
      up.multiplyScalar(this.constants.cameraSpeed * delta);
      this.camera.position.add(up);
    }
    if (this.controls.flyDown) {
      const down = new THREE.Vector3().copy(this.camera.up).normalize();
      down.multiplyScalar(-1 * this.constants.cameraSpeed * delta);
      this.camera.position.add(down);
    }
    this.cameraUpdater(this.camera);
  }

  configureAnimation(config: { durationSeconds?: number; easing?: 'easeInOutCubic' | 'linear'; enableSelectionAnimation?: boolean }): void {
    if (config.durationSeconds !== undefined) {
      this.animationConfig.durationSeconds = config.durationSeconds;
    }
    if (config.easing) {
      this.animationConfig.easing = config.easing;
    }
    if (config.enableSelectionAnimation !== undefined) {
      this.animationConfig.selectionAnimationEnabled = config.enableSelectionAnimation;
    }
  }

  private getEasingValue(t: number): number {
    if (this.animationConfig.easing === 'linear') {
      return t;
    }
    return this.easeInOutCubic(t);
  }

  private easeInOutCubic(t: number): number {
    return t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  sizeUpdate(newSize: { width: number; height: number }): void {
    this.camera.aspect = newSize.width / newSize.height;
    this.variables.size.width = newSize.width;
    this.variables.size.height = newSize.height;
    this.camera.updateProjectionMatrix();
  }

  keyboardEvent(event: KeyboardEvent): void {
    if (event.type === 'keydown') {
      switch (event.key) {
        case 'w':
          this.controls.forward = true;
          if (this.onCameraMove) this.onCameraMove();
          break;
        case 's':
          this.controls.backward = true;
          if (this.onCameraMove) this.onCameraMove();
          break;
        case 'a':
          this.controls.left = true;
          if (this.onCameraMove) this.onCameraMove();
          break;
        case 'd':
          this.controls.right = true;
          if (this.onCameraMove) this.onCameraMove();
          break;
        case ' ':
          this.controls.flyUp = true;
          if (this.onCameraMove) this.onCameraMove();
          break;
        case 'Shift':
          this.controls.flyDown = true;
          if (this.onCameraMove) this.onCameraMove();
          break;
        case 'Escape':
          this.resetCameraFocus();
          break;
        case 'r':
        case 'R':
          this.resetToDefaultOverview(this.smoothResetEnabled);
          break;
      }
    }
    else if (event.type === 'keyup') {
      switch (event.key) {
        case 'w':
          this.controls.forward = false;
          break;
        case 's':
          this.controls.backward = false;
          break;
        case 'a':
          this.controls.left = false;
          break;
        case 'd':
          this.controls.right = false;
          break;
        case ' ':
          this.controls.flyUp = false;
          break;
        case 'Shift':
          this.controls.flyDown = false;
          break;
      }
    }
  }

  mouseEvent(event: MouseEvent): void {
    // Safety check: if right mouse button (2) is not held, ensure mouseDown is false
    // This prevents the camera from getting stuck in "drag" mode if mouseUp was missed
    if (this.controls.mouseDown && (event.buttons & 2) === 0) {
      this.controls.mouseDown = false;
    }

    if (this.controls.orbit && !this.controls.mouseDown) {
      return;
    }

    this.mouseState.yaw += event.movementX * 0.005;
    this.mouseState.pitch += event.movementY * 0.005;

    // Clear spotlight when camera moves
    if (this.controls.mouseDown && this.onCameraMove) {
      this.onCameraMove();
    }

    this.mouseState.pitch %= Math.PI * 2;

    if (this.mouseState.pitch >= Math.PI / 2 - 0.01) {
      this.mouseState.pitch = Math.PI / 2 - 0.01;
    }

    if (this.controls.orbit && this.mouseState.pitch >= -0.05) {
      this.mouseState.pitch = -0.05;
    }

    if (this.mouseState.pitch <= -1 * Math.PI / 2 + 0.01) {
      this.mouseState.pitch = -1 * Math.PI / 2 + 0.01;
    }

    if (this.controls.orbit && this.controls.mouseDown) {
      let pos = this.center.clone();

      pos.x += this.variables.cameraDistance * Math.cos(this.mouseState.yaw) * Math.cos(this.mouseState.pitch);
      pos.y += this.variables.cameraDistance * -1.0 * Math.sin(this.mouseState.pitch);
      pos.z += this.variables.cameraDistance * Math.sin(this.mouseState.yaw) * Math.cos(this.mouseState.pitch);

      const adjustedPos = this.getAdjustedPosition(this.center, pos);
      this.camera.position.copy(adjustedPos);

      this.camera.lookAt(this.center);
    }
    if (!this.controls.orbit){
      let pos = this.camera.position.clone();

      pos.x += Math.cos(this.mouseState.yaw) * Math.cos(this.mouseState.pitch);
      pos.y += -1.0 * Math.sin(this.mouseState.pitch);
      pos.z += Math.sin(this.mouseState.yaw) * Math.cos(this.mouseState.pitch);

      this.camera.lookAt(pos);
    }
    this.camera.updateProjectionMatrix();
  }

  private findClickableAncestor(obj: THREE.Object3D | null): THREE.Object3D | null {
    while (obj) {
      const ud = (obj.userData as { [k: string]: any } | undefined);
      if (ud && ud['isClickable']) return obj;
      obj = obj.parent;
    }
    return null;
  }

  resetCameraFocus(): void {
    console.log('Resetting camera focus to center');

    this.focusedObject = null;
    this.variables.cameraDistance = this.constants.defaultCameraDistance;

    const targetCenter = new THREE.Vector3(0, 0, 0);
    const targetPos = targetCenter.clone();

    targetPos.x += this.variables.cameraDistance * Math.cos(this.mouseState.yaw) * Math.cos(this.mouseState.pitch);
    targetPos.y += this.variables.cameraDistance * -1.0 * Math.sin(this.mouseState.pitch);
    targetPos.z += this.variables.cameraDistance * Math.sin(this.mouseState.yaw) * Math.cos(this.mouseState.pitch);

    this.startTransition(targetPos, targetCenter, true);
  }

  getNewFocus(screenSpaceCoords:THREE.Vector2): void {
    this.mouseState.rayCaster.setFromCamera(screenSpaceCoords, this.camera);

    const intersects = this.mouseState.rayCaster.intersectObjects(this.scene.children, true);
    console.log('Total intersections:', intersects.length);

    if (intersects.length > 0) {
      // Iterate through intersections to find the first clickable object
      // This prevents non-clickable objects (like effects or transparent meshes) from blocking selection
      let selectedObject: THREE.Object3D | null = null;
      let hitPoint: THREE.Vector3 | null = null;

      for (const intersect of intersects) {
        const candidate = this.findClickableAncestor(intersect.object);
        if (candidate) {
          selectedObject = candidate;
          hitPoint = intersect.point;
          break;
        }
      }

      if (selectedObject && hitPoint) {
        const ud = selectedObject.userData as { [k: string]: any } | undefined;
        console.log('Found clickable ancestor:', selectedObject.name);

        if (ud && ud['isClickable']) {
          console.log('Clicked on clickable object:');
          console.log('Full userData:', ud);

          console.log('Checking if onObjectClicked callback exists:', !!this.onObjectClicked);
          if (this.onObjectClicked) {
            console.log('Calling onObjectClicked callback with userData:', ud);
            this.onObjectClicked(ud as ObjectUserData);
            console.log('Callback execution completed');
          } else {
            console.warn('onObjectClicked callback is not set!');
          }

          if (this.onObjectSelected) {
            this.onObjectSelected(selectedObject, hitPoint.clone());
          }

          this.focusedObject = selectedObject;

          const targetCenter = hitPoint.clone();
          const targetPos = targetCenter.clone();
          const closeDistance = this.constants.defaultCameraDistance * 0.2;
          this.variables.cameraDistance = closeDistance;

          targetPos.x += closeDistance * Math.cos(this.mouseState.yaw) * Math.cos(this.mouseState.pitch);
          targetPos.y += closeDistance * -1.0 * Math.sin(this.mouseState.pitch);
          targetPos.z += closeDistance * Math.sin(this.mouseState.yaw) * Math.cos(this.mouseState.pitch);

          const adjustedTargetPos = this.getAdjustedPosition(targetCenter, targetPos);

          this.startTransition(
            adjustedTargetPos,
            targetCenter,
            this.animationConfig.selectionAnimationEnabled
          );
        }
      } else {
        console.log('No clickable ancestor found in intersections');
      }
    } else {
      console.log('No intersections found');
    }
  }

  mouseDown(event: MouseEvent): void {
    console.log('mouseDown: ' + event.button + '\n');
    switch (event.button) {
      case 0:
        const rect = this.canvas.getBoundingClientRect();
        // Convert to normalized device coordinates (-1 to +1)
        const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        this.getNewFocus(new THREE.Vector2(x, y));
        break;
      case 2:
        this.controls.mouseDown = true;
        break;

    }
  }

  mouseUp(event: MouseEvent): void {
    switch (event.button) {
      case 2:
        this.controls.mouseDown = false;
        break

    }
  }

  onFocus(): void {
  }

  onBlur(): void {
  }

  setSmoothResetEnabled(enabled: boolean): void {
    this.smoothResetEnabled = enabled;
  }

  resetToDefaultOverview(animated: boolean = true): void {
    this.focusedObject = null;
    const targetCenter = this.defaultOverview.target.clone();
    const targetPos = this.defaultOverview.position.clone();

    this.variables.cameraDistance = targetPos.distanceTo(targetCenter);

    this.startTransition(targetPos, targetCenter, animated);
  }

  private hasActiveInput(): boolean {
    return this.controls.forward
      || this.controls.backward
      || this.controls.left
      || this.controls.right
      || this.controls.flyUp
      || this.controls.flyDown
      || this.controls.mouseDown;
  }

  private startTransition(targetPos: THREE.Vector3, targetCenter: THREE.Vector3, animated: boolean): void {
    if (!animated || this.animationConfig.durationSeconds <= 0) {
      this.center.copy(targetCenter);
      this.camera.position.copy(targetPos);
      this.camera.lookAt(targetCenter);
      this.animationState.isAnimating = false;
      this.cameraUpdater(this.camera);
      return;
    }

    this.animationState.startPosition.copy(this.camera.position);
    this.animationState.targetPosition.copy(targetPos);
    this.animationState.startCenter.copy(this.center);
    this.animationState.targetCenter.copy(targetCenter);
    this.animationState.progress = 0;
    this.animationState.isAnimating = true;
  }

  private isDescendant(child: THREE.Object3D, parent: THREE.Object3D): boolean {
    let curr: THREE.Object3D | null = child;
    while(curr) {
      if (curr === parent) return true;
      curr = curr.parent;
    }
    return false;
  }

  private getAdjustedPosition(target: THREE.Vector3, idealPosition: THREE.Vector3): THREE.Vector3 {
    if (!this.focusedObject) return idealPosition;

    const direction = new THREE.Vector3().subVectors(idealPosition, target);
    const fullDistance = direction.length();
    if (fullDistance < 0.1) return idealPosition;

    direction.normalize();

    // Start ray slightly away from target to avoid hitting the target object itself immediately
    const startOffset = 5.0;

    // If the camera is already very close, don't try to adjust further
    if (fullDistance <= startOffset) return idealPosition;

    const startPoint = target.clone().add(direction.clone().multiplyScalar(startOffset));

    // Raycast from offset start point to camera
    this.mouseState.rayCaster.set(startPoint, direction);

    // We only care about obstacles between startPoint and idealPosition
    const originalFar = this.mouseState.rayCaster.far;
    this.mouseState.rayCaster.far = fullDistance - startOffset;

    // Intersect everything
    const intersects = this.mouseState.rayCaster.intersectObjects(this.scene.children, true);

    // Reset far
    this.mouseState.rayCaster.far = originalFar;

    for (const intersect of intersects) {
      // Ignore focused object and its children
      if (this.isDescendant(intersect.object, this.focusedObject)) continue;

      // If we hit something, it is an obstacle.
      // intersect.distance is from startPoint.
      const distFromTarget = startOffset + intersect.distance;
      const buffer = 2.0;
      const newDist = Math.max(startOffset, distFromTarget - buffer);

      return target.clone().add(direction.multiplyScalar(newDist));
    }

    return idealPosition;
  }
}
