import * as THREE from 'three';
import {enableShadows} from './shadow-helper';

export class Dock {
  scene: THREE.Scene;
  mesh : THREE.Object3D;
  position = { x: 0, y: 0, z: 0 };
  rotation: number = 0;

  constructor(private dockData: any, private index: number) {}

  start(scene: THREE.Scene): void {
    this.scene = scene;
    this.createDockBlock();
  }

  createDockBlock(): void {
    const length = 70; // Tangential length
    const width = 80;  // Radial width
    const height = 4;  // Thickness of the block

    const geometry = new THREE.BoxGeometry(length, height, width);

    const textureLoader = new THREE.TextureLoader();
    const texture = textureLoader.load('microcement-800-mm-architextures.jpg');
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 2);

    const material = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.9,
      metalness: 0.1
    });

    this.mesh = new THREE.Mesh(geometry, material);

    this.mesh.position.set(this.position.x, this.position.y, this.position.z);
    this.mesh.rotation.y = this.rotation;

    // Adjust Y so the top surface is at y=2.0 (above waves)
    this.mesh.position.y = 2.0 - (height / 2);

    this.mesh.userData = {
      data: this.dockData,
      type: 'dock',
      isClickable: true
    }
    enableShadows(this.mesh);
    this.scene.add(this.mesh);
  }

  update(): void {}
  keyboardEvent(): void {}
  mouseEvent(): void {}
  mouseDown(): void {}
  mouseUp(): void {}
  onFocus(): void {}
  onBlur(): void {}
  sizeUpdate(): void {}
}
