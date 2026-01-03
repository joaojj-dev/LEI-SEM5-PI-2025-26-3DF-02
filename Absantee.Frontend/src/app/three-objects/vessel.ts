import * as THREE from 'three';
import { TextureConfigService } from '../services/texture-config.service';
import {ThreeObject} from '../three-environment/threeObject';
import { ModelLoader } from '../three-environment/model-loader';
import {enableShadows} from './shadow-helper';
import { VesselStatusIndicator } from './vessel-status-indicator';
import { OperationalStatus } from '../models/operational-status.model';
import { Vessel as VesselModel } from '../models/port-layout.models';

export class Vessel implements ThreeObject{
  scene: THREE.Scene;
  mesh: THREE.Object3D;
  position: {x:number, y:number, z:number} = { x: 0, y: 0, z: 0 };
  rotation: number = 0;
  private statusIndicator: VesselStatusIndicator | null = null;
  operationalStatus: OperationalStatus = 'waiting';

  private loadedResolve: () => void;
  public loaded: Promise<void>;

  constructor(
    private vesselData: VesselModel,
    private index: number,
    private textureService?: TextureConfigService
  ) {
    this.loaded = new Promise<void>((resolve) => {
      this.loadedResolve = resolve;
    });
  }

  cameraUpdater: (camera: THREE.Camera) => void;
  onCameraChanged?: ((camera: THREE.Camera) => void) | undefined;

  start(scene: THREE.Scene): void {
    this.scene = scene;

    // Use vesselType.name or type field
    const vesselType = this.vesselData.vesselType?.name?.toLowerCase() || this.vesselData.type?.toLowerCase() || 'cargo';

    // Move vessel farther from center (docks)
    const dist = Math.sqrt(this.position.x * this.position.x + this.position.z * this.position.z);
    if (dist > 0) {
      const offset = 17.5; // Move 17.5 units farther
      const scale = (dist + offset) / dist;
      this.position.x *= scale;
      this.position.z *= scale;
    }

    const onError = (error: any) => {
      console.error('Error loading vessel model:', error);
      this.loadedResolve();
    };

    switch (vesselType) {
      case 'cargo':
      case 'container':
        ModelLoader.getGLTFLoader().load('cargo_ship/scene.gltf', this.meshLoaded.bind(this), undefined, onError);
        this.rotation += Math.PI / 2;
        this.position.y -= 17;
        break;
      case 'tanker':
        ModelLoader.getGLTFLoader().load('tanker_ship/scene.gltf', this.meshLoaded.bind(this), undefined, onError);
        this.position.y -= 7;
        break;
      default:
        ModelLoader.getGLTFLoader().load('cargo_ship/scene.gltf', this.meshLoaded.bind(this), undefined, onError);
        this.rotation += Math.PI / 2;
        this.position.y -= 7;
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
    this.mesh.userData = {
      data: this.vesselData,
      type: 'vessel',
      isClickable: true
    }
    enableShadows(this.mesh);

    this.scene.add(this.mesh);

    // Create and add status indicator
    this.statusIndicator = new VesselStatusIndicator();
    this.statusIndicator.setPosition(this.position.x, this.position.y, this.position.z);
    this.statusIndicator.updateStatus(this.operationalStatus);
    this.scene.add(this.statusIndicator.getSprite());

    this.loadedResolve();
  }


  update(deltaTime: number): void {
    if (this.mesh && this.modelLoaded) {
      this.mesh.position.y = this.position.y + Math.sin(Date.now() * 0.001) * 0.2;
    }
  }

  /**
   * Update the operational status of this vessel
   */
  updateOperationalStatus(status: OperationalStatus): void {
    this.operationalStatus = status;
    if (this.statusIndicator) {
      this.statusIndicator.updateStatus(status);
    }
  }

  /**
   * Cleanup resources
   */
  dispose(): void {
    if (this.statusIndicator) {
      this.statusIndicator.dispose();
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
