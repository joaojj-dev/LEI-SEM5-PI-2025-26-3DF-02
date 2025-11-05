import * as THREE from 'three';
import { ThreeObject } from '../three-environment/threeObject';

export class Earth implements ThreeObject {
  scene: THREE.Scene;

  cube: THREE.Mesh;

  coords: THREE.Vector3;

  constructor(coords : THREE.Vector3) {
    this.coords = coords;
  }

  start(scene : THREE.Scene): void {
    this.scene = scene;

    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshLambertMaterial({color: 0xffffff });
    this.cube = new THREE.Mesh(geometry, material);
    this.cube.position.set(this.coords.x, this.coords.y, this.coords.z);
    this.scene.add(this.cube);
  }

  update(delta: number): void {
    this.cube.rotation.x += delta;
    this.cube.rotation.y += delta;
  }

  keyboardEvent(event: KeyboardEvent): void {
    this.cube.position.z = this.cube.position.z - 1.0;
  }

  mouseEvent(event: MouseEvent): void {

  }
}
