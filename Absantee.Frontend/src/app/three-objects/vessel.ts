import * as THREE from 'three';
import { TextureConfigService } from '../services/texture-config.service';

export class Vessel {
  scene: THREE.Scene | null = null;
  mesh: THREE.Group | null = null;
  position = { x: 0, y: 0, z: 0 };
  rotation: number = 0;

  constructor(
    private vesselData: any,
    private index: number,
    private textureService?: TextureConfigService
  ) {}

  start(scene: THREE.Scene): void {
    this.scene = scene;
    this.mesh = new THREE.Group();

    // Use default materials immediately for synchronous rendering
    const materials: any = {
      hull: new THREE.MeshStandardMaterial({
        color: this.getVesselColor(),
        roughness: 0.6,
        metalness: 0.8
      }),
      deck: new THREE.MeshStandardMaterial({
        color: 0x95a5a6,
        roughness: 0.7,
        metalness: 0.3
      }),
      cabin: new THREE.MeshStandardMaterial({
        color: 0xecf0f1,
        roughness: 0.5,
        metalness: 0.2
      })
    };


    // Create vessel hull
    const hullGeometry = new THREE.BoxGeometry(8, 3, 20);
    const hull = new THREE.Mesh(hullGeometry, materials.hull);
    hull.position.y = 2;
    hull.castShadow = true;
    hull.receiveShadow = true;
    this.mesh.add(hull);

    // Create vessel bow (front)
    const bowGeometry = new THREE.ConeGeometry(4, 6, 4);
    const bow = new THREE.Mesh(bowGeometry, materials.hull);
    bow.position.set(0, 2, -13);
    bow.rotation.x = Math.PI / 2;
    bow.rotation.z = Math.PI / 4;
    bow.castShadow = true;
    this.mesh.add(bow);

    // Create deck
    const deckGeometry = new THREE.BoxGeometry(7.5, 0.5, 19);
    const deck = new THREE.Mesh(deckGeometry, materials.deck);
    deck.position.y = 3.7;
    deck.castShadow = true;
    deck.receiveShadow = true;
    this.mesh.add(deck);

    // Create cabin/bridge
    const cabinGeometry = new THREE.BoxGeometry(5, 4, 6);
    const cabin = new THREE.Mesh(cabinGeometry, materials.cabin);
    cabin.position.set(0, 6, 4);
    cabin.castShadow = true;
    cabin.receiveShadow = true;
    this.mesh.add(cabin);

    // Create bridge windows
    const windowGeometry = new THREE.BoxGeometry(4, 1.5, 0.2);
    const windowMaterial = new THREE.MeshStandardMaterial({
      color: 0x87ceeb,
      roughness: 0.1,
      metalness: 0.9,
      transparent: true,
      opacity: 0.7
    });

    const frontWindow = new THREE.Mesh(windowGeometry, windowMaterial);
    frontWindow.position.set(0, 6.5, 1);
    this.mesh.add(frontWindow);

    // Create chimney/funnel
    const chimneyGeometry = new THREE.CylinderGeometry(0.8, 1, 3, 8);
    const chimneyMaterial = new THREE.MeshStandardMaterial({
      color: 0xff4444,
      roughness: 0.5,
      metalness: 0.6
    });
    const chimney = new THREE.Mesh(chimneyGeometry, chimneyMaterial);
    chimney.position.set(0, 9.5, 5);
    chimney.castShadow = true;
    this.mesh.add(chimney);

    // Add vessel name label if available
    if (this.vesselData.name) {
      this.addNameLabel(this.vesselData.name);
    }

    this.mesh.position.set(this.position.x, this.position.y, this.position.z);
    this.mesh.rotation.y = this.rotation;
    scene.add(this.mesh);
  }

  private getVesselColor(): number {
    // Determine color based on vessel type or data
    if (this.vesselData.type) {
      const type = this.vesselData.type.toLowerCase();
      if (type.includes('cargo')) return 0x2c3e50;
      if (type.includes('tanker')) return 0x34495e;
      if (type.includes('container')) return 0x3498db;
      if (type.includes('bulk')) return 0x7f8c8d;
      if (type.includes('passenger')) return 0xecf0f1;
    }
    return 0x2c3e50; // default dark blue
  }

  private addNameLabel(name: string): void {
    // Create a canvas for the text texture
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;

    // Draw background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw text
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name.substring(0, 20), canvas.width / 2, canvas.height / 2);

    const texture = new THREE.CanvasTexture(canvas);
    const labelMaterial = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true
    });

    const labelGeometry = new THREE.PlaneGeometry(6, 1.5);
    const label = new THREE.Mesh(labelGeometry, labelMaterial);
    label.position.set(0, 2.5, 10.5);
    this.mesh!.add(label);
  }

  update(deltaTime: number): void {
    // Add any animation logic here (e.g., bobbing in water)
    if (this.mesh) {
      // Subtle bobbing effect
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

