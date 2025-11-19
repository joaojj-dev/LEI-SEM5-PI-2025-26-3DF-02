import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';

export class Dock {
  scene: THREE.Scene;
  mesh : THREE.Object3D;
  position = { x: 0, y: 0, z: 0 };
  rotation: number = 0;
  static loader : GLTFLoader = new GLTFLoader();

  constructor(private dockData: any, private index: number) {}

  start(scene: THREE.Scene): void {
    this.scene = scene;

    Dock.loader.load( '/dock/scene.gltf', this.dock.bind(this));
  }

  dock(gltf: any): void {
    const dockModel = gltf.scene;
    dockModel.position.set(this.position.x, this.position.y, this.position.z);
    dockModel.rotation.y = this.rotation;
    this.mesh = gltf.scene;
    this.scene.add(dockModel);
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
