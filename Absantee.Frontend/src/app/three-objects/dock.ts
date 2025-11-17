import * as THREE from 'three';
import { TextureConfigService } from '../services/texture-config.service';

export class Dock {
  scene: THREE.Scene | null = null;
  mesh: THREE.Group | null = null;
  position = { x: 0, y: 0, z: 0 };
  rotation: number = 0;

  constructor(
    private dockData: any,
    private index: number,
    private textureService?: TextureConfigService
  ) {}

  start(scene: THREE.Scene): void {
    this.scene = scene;
    this.mesh = new THREE.Group();

    // Use default materials immediately with procedural textures
    const woodTexture = this.createWoodTexture();
    const roughnessTexture = this.createWoodRoughnessMap();

    const materials: any = {
      platform: new THREE.MeshStandardMaterial({
        map: woodTexture,
        roughnessMap: roughnessTexture,
        roughness: 0.8,
        metalness: 0.1
      }),
      pillar: new THREE.MeshStandardMaterial({
        color: 0x3d2817,
        roughness: 0.9,
        metalness: 0.1
      }),
      guideLine: new THREE.MeshStandardMaterial({
        color: 0xffcc00,
        roughness: 0.3,
        metalness: 0.6
      }),
      bollard: new THREE.MeshStandardMaterial({
        color: 0x444444,
        roughness: 0.7,
        metalness: 0.9
      })
    };


    const platformGeometry = new THREE.BoxGeometry(10, 0.8, 25);
    const platform = new THREE.Mesh(platformGeometry, materials.platform);
    platform.position.y = 4;
    platform.castShadow = true;
    platform.receiveShadow = true;
    this.mesh.add(platform);

    const pillarGeometry = new THREE.CylinderGeometry(0.4, 0.5, 8, 12);
    const pillarPositions = [
      { x: -4, z: -10 }, { x: 4, z: -10 },
      { x: -4, z: 0 }, { x: 4, z: 0 },
      { x: -4, z: 10 }, { x: 4, z: 10 }
    ];

    pillarPositions.forEach(pos => {
      const pillar = new THREE.Mesh(pillarGeometry, materials.pillar);
      pillar.position.set(pos.x, 0, pos.z);
      pillar.castShadow = true;
      this.mesh!.add(pillar);
    });

    const beamGeometry = new THREE.BoxGeometry(9, 0.3, 0.5);
    [-10, 0, 10].forEach(z => {
      const beam = new THREE.Mesh(beamGeometry, materials.platform);
      beam.position.set(0, 3.2, z);
      beam.castShadow = true;
      this.mesh!.add(beam);
    });

    const lineGeometry = new THREE.BoxGeometry(0.2, 0.4, 27);
    const guideLine = new THREE.Mesh(lineGeometry, materials.guideLine);
    guideLine.position.set(5.5, 4.5, 0);
    guideLine.castShadow = true;
    this.mesh.add(guideLine);

    const bollardGeometry = new THREE.CylinderGeometry(0.25, 0.35, 1, 12);
    [-10, 0, 10].forEach(z => {
      const bollard = new THREE.Mesh(bollardGeometry, materials.bollard);
      bollard.position.set(-4.5, 4.8, z);
      bollard.castShadow = true;
      this.mesh!.add(bollard);
    });

    this.mesh.position.set(this.position.x, this.position.y, this.position.z);
    this.mesh.rotation.y = this.rotation;
    scene.add(this.mesh);
  }

  private createWoodTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#5c3317';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = '#4a2511';
    ctx.lineWidth = 3;
    for (let i = 0; i < 512; i += 8) {
      ctx.beginPath();
      ctx.moveTo(0, i + Math.random() * 4 - 2);
      ctx.lineTo(512, i + Math.random() * 4 - 2);
      ctx.stroke();
    }

    for (let i = 0; i < 20; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const radius = Math.random() * 15 + 5;

      ctx.fillStyle = '#3d1f0a';
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return texture;
  }

  private createWoodRoughnessMap(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Base roughness
    ctx.fillStyle = '#cccccc';
    ctx.fillRect(0, 0, 512, 512);

    // Add grain variation
    ctx.strokeStyle = '#aaaaaa';
    ctx.lineWidth = 2;
    for (let i = 0; i < 512; i += 8) {
      ctx.beginPath();
      ctx.moveTo(0, i + Math.random() * 4 - 2);
      ctx.lineTo(512, i + Math.random() * 4 - 2);
      ctx.stroke();
    }

    // Add knots (higher roughness areas)
    for (let i = 0; i < 20; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const radius = Math.random() * 15 + 5;

      ctx.fillStyle = '#888888';
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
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
