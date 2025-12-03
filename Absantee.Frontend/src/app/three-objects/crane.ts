import * as THREE from 'three';
import { TextureConfigService } from '../services/texture-config.service';
import {enableShadows} from './shadow-helper';

export class Crane {
  scene: THREE.Scene | null = null;
  mesh: THREE.Group | null = null;
  position = { x: 0, y: 0, z: 0 };
  rotation: number = 0;

  private hook: THREE.Mesh | null = null;
  private animationState = { hookHeight: 0, jibRotation: 0 };

  constructor(
    private craneData: any,
    private index: number,
    private textureService?: TextureConfigService
  ) {}

  start(scene: THREE.Scene): void {
    this.scene = scene;
    this.mesh = new THREE.Group();

    // Use default materials immediately for synchronous rendering
    const materials: any = {
      structure: new THREE.MeshStandardMaterial({
        color: 0xff6b00,
        roughness: 0.5,
        metalness: 0.7
      }),
      cable: new THREE.MeshStandardMaterial({
        color: 0x333333,
        roughness: 0.4,
        metalness: 0.9
      }),
      hook: new THREE.MeshStandardMaterial({
        color: 0xffff00,
        roughness: 0.3,
        metalness: 0.8
      })
    };


    // Create crane base
    const baseGeometry = new THREE.CylinderGeometry(2, 3, 2, 8);
    const base = new THREE.Mesh(baseGeometry, materials.structure);
    base.position.y = 1;
    base.castShadow = true;
    base.receiveShadow = true;
    this.mesh.add(base);

    // Create rotating platform
    const platformGeometry = new THREE.CylinderGeometry(2.5, 2.5, 0.5, 8);
    const platform = new THREE.Mesh(platformGeometry, materials.structure);
    platform.position.y = 2.3;
    platform.castShadow = true;
    platform.receiveShadow = true;
    this.mesh.add(platform);

    // Create tower/mast
    const towerGeometry = new THREE.BoxGeometry(1, 20, 1);
    const tower = new THREE.Mesh(towerGeometry, materials.structure);
    tower.position.y = 12.5;
    tower.castShadow = true;
    tower.receiveShadow = true;
    this.mesh.add(tower);

    // Create horizontal jib (boom)
    const jibGroup = new THREE.Group();
    jibGroup.position.y = 22;

    const jibGeometry = new THREE.BoxGeometry(0.6, 0.6, 25);
    const jib = new THREE.Mesh(jibGeometry, materials.structure);
    jib.position.z = 12.5;
    jib.castShadow = true;
    jib.receiveShadow = true;
    jibGroup.add(jib);

    // Create counter-jib (back part)
    const counterJibGeometry = new THREE.BoxGeometry(0.6, 0.6, 8);
    const counterJib = new THREE.Mesh(counterJibGeometry, materials.structure);
    counterJib.position.z = -4;
    counterJib.castShadow = true;
    counterJib.receiveShadow = true;
    jibGroup.add(counterJib);

    // Add counterweight
    const counterweightGeometry = new THREE.BoxGeometry(2, 2, 2);
    const counterweight = new THREE.Mesh(counterweightGeometry, materials.structure);
    counterweight.position.set(0, -1, -7);
    counterweight.castShadow = true;
    counterweight.receiveShadow = true;
    jibGroup.add(counterweight);

    this.mesh.add(jibGroup);

    // Create trolley (moves along jib)
    const trolleyGeometry = new THREE.BoxGeometry(1.2, 0.8, 1.2);
    const trolley = new THREE.Mesh(trolleyGeometry, materials.structure);
    trolley.position.set(0, 21.5, 12);
    trolley.castShadow = true;
    trolley.receiveShadow = true;
    this.mesh.add(trolley);

    // Create cable
    const cableGeometry = new THREE.CylinderGeometry(0.05, 0.05, 15, 8);
    const cable = new THREE.Mesh(cableGeometry, materials.cable);
    cable.position.set(0, 14, 12);
    cable.castShadow = true;
    cable.receiveShadow = true;
    this.mesh.add(cable);

    // Create hook
    const hookGeometry = new THREE.CylinderGeometry(0.3, 0.5, 1, 8);
    this.hook = new THREE.Mesh(hookGeometry, materials.hook);
    this.hook.position.set(0, 6.5, 12);
    this.hook.castShadow = true;
    this.hook.receiveShadow = true;
    this.mesh.add(this.hook);

    // Add hook details (shackle)
    const shackleGeometry = new THREE.TorusGeometry(0.4, 0.1, 8, 12);
    const shackle = new THREE.Mesh(shackleGeometry, materials.hook);
    shackle.position.set(0, 7.2, 12);
    shackle.rotation.x = Math.PI / 2;
    shackle.castShadow = true;
    shackle.receiveShadow = true;
    this.mesh.add(shackle);

    // Add diagonal supports for tower
    this.addTowerSupports(materials.structure);

    // Add operator cabin
    this.addOperatorCabin(materials.structure);

    this.mesh.position.set(this.position.x, this.position.y, this.position.z);
    this.mesh.rotation.y = this.rotation;
    this.mesh.userData = {
      data: this.craneData,
      type: 'crane',
      isClickable: true
    }
    enableShadows(this.mesh);
    scene.add(this.mesh);
  }

  private addTowerSupports(material: THREE.Material): void {
    const supportGeometry = new THREE.CylinderGeometry(0.15, 0.15, 20, 6);

    const positions = [
      { x: -0.8, z: -0.8 },
      { x: 0.8, z: -0.8 },
      { x: -0.8, z: 0.8 },
      { x: 0.8, z: 0.8 }
    ];

    positions.forEach(pos => {
      const support = new THREE.Mesh(supportGeometry, material);
      support.position.set(pos.x, 12.5, pos.z);
      support.castShadow = true;
      this.mesh!.add(support);
    });

    // Add cross bracing
    for (let h = 5; h < 20; h += 5) {
      const braceGeometry = new THREE.BoxGeometry(1.6, 0.1, 0.1);
      const brace1 = new THREE.Mesh(braceGeometry, material);
      brace1.position.set(0, h, -0.8);
      this.mesh!.add(brace1);

      const brace2 = new THREE.Mesh(braceGeometry, material);
      brace2.position.set(0, h, 0.8);
      this.mesh!.add(brace2);
    }
  }

  private addOperatorCabin(material: THREE.Material): void {
    const cabinGeometry = new THREE.BoxGeometry(2, 2, 2);
    const cabinMaterial = new THREE.MeshStandardMaterial({
      color: 0xf0f0f0,
      roughness: 0.4,
      metalness: 0.3
    });
    const cabin = new THREE.Mesh(cabinGeometry, cabinMaterial);
    cabin.position.set(0, 23.5, -1);
    cabin.castShadow = true;
    cabin.receiveShadow = true;
    this.mesh!.add(cabin);

    // Add cabin windows
    const windowGeometry = new THREE.PlaneGeometry(1.5, 1.2);
    const windowMaterial = new THREE.MeshStandardMaterial({
      color: 0x87ceeb,
      roughness: 0.1,
      metalness: 0.9,
      transparent: true,
      opacity: 0.6
    });

    const window = new THREE.Mesh(windowGeometry, windowMaterial);
    window.castShadow = true;
    window.receiveShadow = true;
    window.position.set(0, 23.5, 0.01);
    window.userData = this.craneData;
    this.mesh!.add(window);
  }

  update(deltaTime: number): void {
    if (this.mesh && this.hook) {
      const time = Date.now() * 0.001;
      this.hook.position.x = Math.sin(time * 0.5) * 0.1;

    }
  }

  // Method to animate the crane (can be called externally)
  animateLifting(targetHeight: number, duration: number = 2000): void {
    if (!this.hook) return;

    const startHeight = this.hook.position.y;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      if (this.hook) {
        this.hook.position.y = startHeight + (targetHeight - startHeight) * progress;
      }

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    animate();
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

