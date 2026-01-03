import * as THREE from 'three';
import {ThreeObject} from '../three-environment/threeObject';
import { ModelLoader } from '../three-environment/model-loader';
import {enableShadows} from './shadow-helper';

export class storageArea implements ThreeObject {
  scene: THREE.Scene;
  position: { x: number; y: number; z: number } = { x: 0, y: 0, z: 0 };
  rotation: number = 0;
  mesh: THREE.Object3D;

  constructor(private areaData: any, private index: number) {}

  start(scene: THREE.Scene): void {
    this.scene = scene;
    ModelLoader.getGLTFLoader().load( '/warehouse/scene.gltf', this.loadStorageArea.bind(this));
  }

  loadStorageArea(gltf: any): void {
    const areaModel = gltf.scene;
    this.mesh = gltf.scene;
    this.mesh.position.set(this.position.x, this.position.y, this.position.z);
    this.mesh.rotateY(this.rotation)
    // Removed manual offsets and rotations to ensure flat placement
    this.mesh.userData = {
      data: this.areaData,
      type: 'storageArea',
      isClickable: true
    }
    enableShadows(this.mesh);
    this.scene.add(areaModel);
  }

  update(delta: number): void {}
  keyboardEvent(): void {}
  mouseEvent(): void {}
  mouseDown(): void {}
  mouseUp(): void {}
  onFocus(): void {}
  onBlur(): void {}
  sizeUpdate(): void {}
  cameraUpdater: (camera: THREE.Camera) => void;
  onCameraChanged?: ((camera: THREE.Camera) => void) | undefined;

}
