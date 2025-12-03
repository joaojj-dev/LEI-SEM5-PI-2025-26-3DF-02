import * as THREE from 'three';
import {ThreeEnvironment} from '../three-environment/three-environment';
import {enableShadows} from './shadow-helper';

export class Dock {
  scene: THREE.Scene;
  mesh : THREE.Object3D;
  position = { x: 0, y: 0, z: 0 };
  rotation: number = 0;

  constructor(private dockData: any, private index: number) {}

  start(scene: THREE.Scene): void {
    this.scene = scene;

    ThreeEnvironment.getGLTFLoader().load( '/dock/scene.gltf', this.dock.bind(this));
  }

  dock(gltf: any): void {
    const dockModel = gltf.scene;
    dockModel.position.set(this.position.x, this.position.y, this.position.z);
    dockModel.rotation.y = this.rotation;
    this.mesh = gltf.scene;
    this.mesh.userData = {
      data: this.dockData,
      type: 'dock',
      isClickable: true
    }
    enableShadows(this.mesh);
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
