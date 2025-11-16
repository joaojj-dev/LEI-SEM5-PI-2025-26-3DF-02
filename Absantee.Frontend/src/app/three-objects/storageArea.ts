import * as THREE from 'three';

export class storageArea {
  scene: THREE.Scene | null = null;
  mesh: THREE.Group | null = null;
  position = { x: 0, y: 0, z: 0 };

  constructor(private areaData: any, private index: number) {}

  start(scene: THREE.Scene): void {
    this.scene = scene;
    this.mesh = new THREE.Group();

    const metalTexture = this.createMetalTexture();

    const baseGeometry = new THREE.BoxGeometry(10, 8, 10);
    const baseMaterial = new THREE.MeshStandardMaterial({
      map: metalTexture,
      roughness: 0.6,
      metalness: 0.4,
      color: 0x7c7c7c
    });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = 4;
    base.castShadow = true;
    base.receiveShadow = true;
    this.mesh.add(base);

    const roofGeometry = new THREE.ConeGeometry(7, 4, 4);
    const roofMaterial = new THREE.MeshStandardMaterial({
      color: 0x8b0000,
      roughness: 0.7,
      metalness: 0.2
    });
    const roof = new THREE.Mesh(roofGeometry, roofMaterial);
    roof.position.y = 10;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    this.mesh.add(roof);

    const doorGeometry = new THREE.BoxGeometry(3, 5, 0.2);
    const doorMaterial = new THREE.MeshStandardMaterial({
      color: 0x3d2817,
      roughness: 0.8
    });
    const door = new THREE.Mesh(doorGeometry, doorMaterial);
    door.position.set(0, 2.5, 5.1);
    door.castShadow = true;
    this.mesh.add(door);

    const windowGeometry = new THREE.BoxGeometry(2, 2, 0.2);
    const windowMaterial = new THREE.MeshStandardMaterial({
      color: 0x87ceeb,
      roughness: 0.1,
      metalness: 0.9,
      transparent: true,
      opacity: 0.6
    });

    for (let i = -3; i <= 3; i += 3) {
      const window1 = new THREE.Mesh(windowGeometry, windowMaterial);
      window1.position.set(-5.1, 5, i);
      window1.rotation.y = Math.PI / 2;
      this.mesh.add(window1);

      const window2 = new THREE.Mesh(windowGeometry, windowMaterial);
      window2.position.set(5.1, 5, i);
      window2.rotation.y = Math.PI / 2;
      this.mesh.add(window2);
    }

    this.mesh.position.set(this.position.x, this.position.y, this.position.z);
    scene.add(this.mesh);
  }

  private createMetalTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#888888';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = '#666666';
    ctx.lineWidth = 4;
    for (let i = 0; i < 512; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
    }

    ctx.fillStyle = '#555555';
    for (let x = 16; x < 512; x += 64) {
      for (let y = 32; y < 512; y += 48) {
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    for (let i = 0; i < 8000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      ctx.fillStyle = Math.random() > 0.5 ? '#999999' : '#777777';
      ctx.fillRect(x, y, 1, 1);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return texture;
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
