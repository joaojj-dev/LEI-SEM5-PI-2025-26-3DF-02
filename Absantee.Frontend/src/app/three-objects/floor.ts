import * as THREE from 'three';
import {enableShadows} from './shadow-helper';

export class Floor {
  scene: THREE.Scene | null = null;
  mesh: THREE.Mesh | null = null;
  material: THREE.MeshPhysicalMaterial | null = null;
  textureLoader: THREE.TextureLoader;
  dispMap: THREE.Texture;

  constructor(private width: number, private depth: number) {}

  start(scene: THREE.Scene): void {
    this.scene = scene;

    const geometry = new THREE.PlaneGeometry(this.width, this.depth, 200, 200);
    this.textureLoader = new THREE.TextureLoader();

    this.dispMap = this.textureLoader.load('oceanDisplacement.png');
    this.dispMap.wrapT = THREE.RepeatWrapping;
    this.dispMap.wrapS = THREE.RepeatWrapping;
    this.dispMap.magFilter = THREE.LinearFilter;
    this.dispMap.minFilter = THREE.LinearFilter;

    this.material = new THREE.MeshPhysicalMaterial({
      color: 0x1010ef,
      displacementMap: this.dispMap,
      displacementScale: 1.5,
      normalMap: this.dispMap,
      roughness: 0,
      metalness: 0.2
    });

    this.mesh = new THREE.Mesh(geometry, this.material);
    this.mesh.rotation.x = -Math.PI / 2;
    this.mesh.position.y = -0.1;
    this.mesh.receiveShadow = true;
    this.mesh.castShadow = false;
    enableShadows(this.mesh);
    scene.add(this.mesh);
  }

  update(delta: number): void {
    this.dispMap.offset.x += 0.01 * delta;
  }
  keyboardEvent(): void {}
  mouseEvent(): void {}
  mouseDown(): void {}
  mouseUp(): void {}
  onFocus(): void {}
  onBlur(): void {}
  sizeUpdate(): void {}
}
