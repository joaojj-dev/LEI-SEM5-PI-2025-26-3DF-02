import * as THREE from 'three';
import { ThreeObject } from '../three-environment/threeObject';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import {ElementRef} from '@angular/core';

export class Camera implements ThreeObject {
  scene: THREE.Scene;
  cameraUpdater : ((camera: THREE.Camera) => void);

  canvas: HTMLCanvasElement;
  pointer: PointerLockControls;
  center : THREE.Vector3 = new THREE.Vector3(0,0,0);

  camera: THREE.PerspectiveCamera;

  controls: { forward: boolean; backward: boolean; left: boolean; right: boolean; flyUp: boolean; flyDown: boolean, orbit: boolean} = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    flyUp: false,
    flyDown: false,
    orbit: false
  };

  mouseState: {locked:boolean, pitch: number, yaw: number} = {
    locked : false,
    pitch : 0.0,
    yaw : Math.PI
  }

  constants: {cameraSpeed: number, mouseSensitivity: number} = {
    cameraSpeed: 10,
    mouseSensitivity: 0.002
  };

  variables: {size: {width: number; height: number}} = {
    size: {width: 0, height: 0}
  }

  constructor() {
  }

  start(scene : THREE.Scene, canvas: ElementRef<HTMLCanvasElement>): void {
    this.scene = scene;
    this.canvas = canvas.nativeElement;

    this.canvas.addEventListener("click", async () => {
      await this.canvas.requestPointerLock();
    });

    this.camera = new THREE.PerspectiveCamera(75, this.variables.size.width / this.variables.size.height, 0.1, 1000);
    this.camera.position.set(0, 5, 10);
    this.pointer = new PointerLockControls(this.camera, canvas.nativeElement.parentElement);

    this.cameraUpdater(this.camera);
  }

  update(delta: number): void {
    let moved = false;

    if (this.controls.forward) {
      const direction = new THREE.Vector3();
      this.camera.getWorldDirection(direction);
      direction.normalize();
      direction.multiplyScalar(this.constants.cameraSpeed * delta);
      this.camera.position.add(direction);
      moved = true;
    }
    if (this.controls.backward) {
      const direction = new THREE.Vector3();
      this.camera.getWorldDirection(direction);
      direction.normalize();
      direction.multiplyScalar(-1 * this.constants.cameraSpeed * delta);
      this.camera.position.add(direction);
      moved = true;
    }
    if (this.controls.left) {
      const direction = new THREE.Vector3();
      this.camera.getWorldDirection(direction);
      direction.normalize();
      const left = new THREE.Vector3().crossVectors(this.camera.up, direction).normalize();
      left.multiplyScalar(this.constants.cameraSpeed * delta);
      this.camera.position.add(left);
      moved = true;
    }
    if (this.controls.right) {
      const direction = new THREE.Vector3();
      this.camera.getWorldDirection(direction);
      direction.normalize();
      const right = new THREE.Vector3().crossVectors(direction, this.camera.up).normalize();
      right.multiplyScalar(this.constants.cameraSpeed * delta);
      this.camera.position.add(right);
      moved = true;
    }
    if (this.controls.flyUp) {
      const up = new THREE.Vector3().copy(this.camera.up).normalize();
      up.multiplyScalar(this.constants.cameraSpeed * delta);
      this.camera.position.add(up);
      moved = true;
    }
    if (this.controls.flyDown) {
      const down = new THREE.Vector3().copy(this.camera.up).normalize();
      down.multiplyScalar(-1 * this.constants.cameraSpeed * delta);
      this.camera.position.add(down);
      moved = true;
    }

    if (this.cameraUpdater && moved) {
      this.cameraUpdater(this.camera);
    }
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
          break;
        case 's':
          this.controls.backward = true;
          break;
        case 'a':
          this.controls.left = true;
          break;
        case 'd':
          this.controls.right = true;
          break;
        case ' ':
          this.controls.flyUp = true;
          break;
        case 'Shift':
          this.controls.flyDown = true;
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
    this.mouseState.yaw += event.movementX * 0.005;
    this.mouseState.pitch += event.movementY * 0.005;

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

    if (this.controls.orbit) {
      let pos = this.center.clone();

      pos.x += 150.0 * Math.cos(this.mouseState.yaw) * Math.cos(this.mouseState.pitch);
      pos.y += 150.0 * -1.0 * Math.sin(this.mouseState.pitch);
      pos.z += 150.0 * Math.sin(this.mouseState.yaw) * Math.cos(this.mouseState.pitch);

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

    if (this.cameraUpdater) {
      this.cameraUpdater(this.camera);
    }
  }

  mouseDown(event: MouseEvent): void {
    console.log(event.button);
    switch (event.button) {
      case 2:
        this.controls.orbit = true;
        break

    }
  }

  mouseUp(event: MouseEvent): void {
    switch (event.button) {
      case 2:
        this.controls.orbit = false;
        break

    }
  }

  onFocus(): void {
  }

  onBlur(): void {
  }
}
