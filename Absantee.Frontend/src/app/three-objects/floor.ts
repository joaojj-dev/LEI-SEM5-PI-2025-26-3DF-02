import * as THREE from 'three';

export class Floor {
  scene: THREE.Scene | null = null;
  mesh: THREE.Mesh | null = null;
  material: THREE.MeshStandardMaterial | null = null;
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

    this.material = new THREE.MeshStandardMaterial({
      color: 0x0066cc,
      displacementMap: this.dispMap,
      displacementScale: 2,
      normalMap: this.dispMap,
      roughness: 0.7,
      metalness: 0.1
    });

    this.mesh = new THREE.Mesh(geometry, this.material);
    this.mesh.rotation.x = -Math.PI / 2;
    this.mesh.position.y = -0.1;
    this.mesh.receiveShadow = true;
    this.mesh.castShadow = false; // Floor doesn't cast shadows, only receives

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
