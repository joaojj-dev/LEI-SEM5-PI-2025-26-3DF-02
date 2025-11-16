import * as THREE from 'three';

export class Floor {
  scene: THREE.Scene | null = null;
  mesh: THREE.Mesh | null = null;

  constructor(private width: number, private depth: number) {}

  start(scene: THREE.Scene): void {
    this.scene = scene;

    const geometry = new THREE.PlaneGeometry(this.width, this.depth, 20, 20);
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#d0d0d0';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = '#a0a0a0';
    ctx.lineWidth = 2;
    for (let i = 0; i < 512; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(8, 8);

    const material = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.9,
      metalness: 0.1
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.rotation.x = -Math.PI / 2;
    this.mesh.position.y = -0.1;
    this.mesh.receiveShadow = true;

    scene.add(this.mesh);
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
