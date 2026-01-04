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
    let modelPath = '/warehouse/scene.gltf';
    if (this.areaData.type && this.areaData.type.toLowerCase() === 'yard') {
      modelPath = '/floor/scene.gltf';
    }
    ModelLoader.getGLTFLoader().load( modelPath, this.loadStorageArea.bind(this));
  }

  loadStorageArea(gltf: any): void {
    const areaModel = gltf.scene;
    this.mesh = gltf.scene;

    if (this.areaData.type && this.areaData.type.toLowerCase() === 'yard') {
      this.mesh.scale.set(0.013, 0.013, 0.013);

      ModelLoader.getGLTFLoader().load('/container/scene.gltf', (containerGltf: any) => {
        const containerProto = containerGltf.scene;
        const occupancy = this.areaData.currentOccupancy || 6;
        const containersPerLayer = 4; // 2x2 grid
        const gridWidth = 2;
        const spacingX = 700;
        const spacingZ = 400;
        const spacingY = 280;

        for(let i=0; i<occupancy; i++) {
          const container = containerProto.clone();
          container.scale.set(6, 6, 6);

          const layer = Math.floor(i / containersPerLayer);
          const indexInLayer = i % containersPerLayer;

          const row = Math.floor(indexInLayer / gridWidth);
          const col = indexInLayer % gridWidth;

          container.position.set(
            (col - 0.5) * spacingX,
            layer * spacingY,
            (row - 0.5) * spacingZ
          );
          enableShadows(container);
          this.mesh.add(container);
        }
      });
    }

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
