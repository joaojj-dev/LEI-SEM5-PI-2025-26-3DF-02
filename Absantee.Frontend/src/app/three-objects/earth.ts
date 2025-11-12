import * as THREE from 'three';
import { ThreeObject } from '../three-environment/threeObject';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import {ElementRef} from '@angular/core';
import {Ports} from './ports';

export class Earth implements ThreeObject {
  scene: THREE.Scene;
  cameraUpdater : ((camera: THREE.Camera) => void);

  canvas: HTMLCanvasElement;
  pointer: PointerLockControls;

  textureLoader: THREE.TextureLoader;
  map: THREE.Texture;
  bumpMap: THREE.Texture;
  roughMap: THREE.Texture;
  cloudMap: THREE.Texture;
  cloudMapTrans: THREE.Texture;
  Earth: THREE.Mesh;
  Clouds: THREE.Mesh;

  camera: THREE.PerspectiveCamera;

  coords: THREE.Vector3;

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
    cameraSpeed: 1,
    mouseSensitivity: 0.002
  };

  variables: {size: {width: number; height: number}} = {
    size: {width: 0, height: 0}
  }

  ports : Ports[];

  constructor(coords : THREE.Vector3) {
    this.coords = coords;
  }

  start(scene : THREE.Scene, canvas: ElementRef<HTMLCanvasElement>): void {
    this.scene = scene;
    this.canvas = canvas.nativeElement;

    this.canvas.addEventListener("click", async () => {
      await this.canvas.requestPointerLock();
    });

    this.pointer = new PointerLockControls(this.camera, canvas.nativeElement.parentElement);

    this.textureLoader = new THREE.TextureLoader();

    this.map = this.textureLoader.load('/earthmap10k.jpg');
    this.map.magFilter = THREE.LinearFilter;
    this.map.minFilter = THREE.LinearFilter;
    this.map.wrapT = THREE.RepeatWrapping;
    this.map.wrapS = THREE.RepeatWrapping;

    this.bumpMap = this.textureLoader.load('/earthbump10k.jpg');
    this.bumpMap.magFilter = THREE.LinearFilter;
    this.bumpMap.minFilter = THREE.LinearFilter;
    this.bumpMap.wrapT = THREE.RepeatWrapping;
    this.bumpMap.wrapS = THREE.RepeatWrapping;

    this.roughMap = this.textureLoader.load('/earthspec10k.jpg');
    this.roughMap.magFilter = THREE.LinearFilter;
    this.roughMap.minFilter = THREE.LinearFilter;
    this.roughMap.wrapT = THREE.RepeatWrapping;
    this.roughMap.wrapS = THREE.RepeatWrapping;

    this.cloudMap = this.textureLoader.load('/earthcloudmap.jpg');
    this.cloudMap.magFilter = THREE.LinearFilter;
    this.cloudMap.minFilter = THREE.LinearFilter;
    this.cloudMap.wrapT = THREE.RepeatWrapping;
    this.cloudMap.wrapS = THREE.RepeatWrapping;

    this.cloudMapTrans = this.textureLoader.load('/earthcloudmaptrans.jpg');
    this.cloudMapTrans.magFilter = THREE.LinearFilter;
    this.cloudMapTrans.minFilter = THREE.LinearFilter;
    this.cloudMapTrans.wrapT = THREE.RepeatWrapping;
    this.cloudMapTrans.wrapS = THREE.RepeatWrapping;

    const geometry = new THREE.SphereGeometry(1, 100);
    const geometry2 = new THREE.SphereGeometry(1.01, 100);
    const material = new THREE.MeshPhysicalMaterial(
      {
        color: 0xffffff,
        map: this.map,
        bumpMap: this.bumpMap,
        bumpScale: 10,
        roughnessMap: this.roughMap
      }
    );

    const cloudMaterial = new THREE.MeshPhysicalMaterial(
      {
        color: 0xffffff,
        alphaMap: this.cloudMapTrans,
        transparent: true
      }
    );

    this.Earth = new THREE.Mesh(geometry, material);
    this.Clouds = new THREE.Mesh(geometry2, cloudMaterial);
    // Enable shadows for meshes
    this.Earth.castShadow = true;
    this.Earth.receiveShadow = true;
    this.Clouds.castShadow = false;
    this.Clouds.receiveShadow = false;
    this.Earth.position.set(this.coords.x, this.coords.y, this.coords.z);
    this.Clouds.position.set(this.coords.x, this.coords.y, this.coords.z);
    this.scene.add(this.Earth);
    this.scene.add(this.Clouds);

    this.camera = new THREE.PerspectiveCamera(75, window.innerHeight / window.innerWidth, 0.1, 1000);
    this.camera.position.set(2, 2, 0);
    this.camera.lookAt(new THREE.Vector3(this.coords.x, this.coords.y, this.coords.z));

    this.cameraUpdater(this.camera);

    this.ports = [new Ports(this.scene)];
  }

  update(delta: number): void {
    this.map.offset.x += 0.01 * delta;
    this.bumpMap.offset.x += 0.01 * delta;
    this.roughMap.offset.x += 0.01 * delta;
    this.cloudMap.offset.x += 0.015 * delta;
    this.cloudMapTrans.offset.x += 0.015 * delta;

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
    if (this.mouseState.pitch <= -1 * Math.PI / 2 - 0.01) {
      this.mouseState.pitch = -1 * Math.PI / 2 - 0.01;
    }

    if (this.controls.orbit) {
      let pos = this.Earth.position.clone();

      pos.x += 10.0 * Math.cos(this.mouseState.yaw) * Math.cos(this.mouseState.pitch);
      pos.y += 10.0 * -1.0 * Math.sin(this.mouseState.pitch);
      pos.z += 10.0 * Math.sin(this.mouseState.yaw) * Math.cos(this.mouseState.pitch);

      this.camera.position.set(pos.x, pos.y, pos.z);

      this.camera.lookAt(this.Earth.position);
    } else {
      let pos = this.camera.position.clone();

      pos.x += Math.cos(this.mouseState.yaw) * Math.cos(this.mouseState.pitch);
      pos.y += -1.0 * Math.sin(this.mouseState.pitch);
      pos.z += Math.sin(this.mouseState.yaw) * Math.cos(this.mouseState.pitch);

      this.camera.lookAt(pos);
    }
    this.camera.updateProjectionMatrix();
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
