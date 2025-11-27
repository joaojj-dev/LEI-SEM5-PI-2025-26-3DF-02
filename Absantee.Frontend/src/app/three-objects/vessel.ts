import * as THREE from 'three';
import { TextureConfigService } from '../services/texture-config.service';
import {ThreeObject} from '../three-environment/threeObject';
import {ThreeEnvironment} from '../three-environment/three-environment';
import {enableShadows} from './shadow-helper';

export class Vessel implements ThreeObject{
  scene: THREE.Scene;
  mesh: THREE.Object3D;
  position: {x:number, y:number, z:number} = { x: 0, y: 0, z: 0 };
  rotation: number = 0;

  constructor(
    private vesselData: any,
    private index: number,
    private textureService?: TextureConfigService
  ) {}

  cameraUpdater: (camera: THREE.Camera) => void;
  onCameraChanged?: ((camera: THREE.Camera) => void) | undefined;

  start(scene: THREE.Scene): void {
    this.scene = scene;

    switch (this.vesselData.type) {
      case 'cargo':
        ThreeEnvironment.getGLTFLoader().load('cargo_ship/scene.gltf', this.meshLoaded.bind(this));
        this.rotation += Math.PI / 2;
        this.position.y -= 6;
        break;
      case 'tanker':
        ThreeEnvironment.getGLTFLoader().load('tanker_ship/scene.gltf', this.meshLoaded.bind(this));
        this.position.y -= 2;
        break;
      case 'container':
        ThreeEnvironment.getGLTFLoader().load('cargo_ship/scene.gltf', this.meshLoaded.bind(this));
        this.rotation += Math.PI / 2;
        this.position.y -= 6;
        break;
    }
  }

  modelLoaded: boolean = false;

  meshLoaded(gltf: any): void {
    this.modelLoaded = true;
    this.mesh = gltf.scene;
    this.mesh.position.set(this.position.x, this.position.y, this.position.z);
    this.mesh.rotateY(this.rotation);
    this.mesh.scale.set(0.2, 0.2, 0.2);

    enableShadows(this.mesh);

    console.log(`[Vessel] Loaded model at position (${this.position.x}, ${this.position.y}, ${this.position.z}), enabled shadows`);

    this.scene.add(this.mesh);
  }


  update(deltaTime: number): void {
    if (this.mesh && !this.modelLoaded) {
      this.mesh.position.y = this.position.y + Math.sin(Date.now() * 0.001) * 0.2;
    }
  }

  // Required ThreeEnvironment interface methods
  keyboardEvent(): void {}
  mouseEvent(): void {}
  mouseDown(): void {}
  mouseUp(): void {}
  onFocus(): void {}
  onBlur(): void {}
  sizeUpdate(): void {}
}
