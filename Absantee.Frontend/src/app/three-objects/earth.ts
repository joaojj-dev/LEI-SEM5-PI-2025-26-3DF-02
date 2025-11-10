import * as THREE from 'three';
import { ThreeObject } from '../three-environment/threeObject';

export class Earth implements ThreeObject {
  scene: THREE.Scene;

  map: THREE.Texture;
  bumpMap: THREE.Texture;
  roughMap: THREE.Texture;
  cloudMap: THREE.Texture;
  cloudMapTrans: THREE.Texture;
  Earth: THREE.Mesh;
  Clouds: THREE.Mesh;

  coords: THREE.Vector3;

  constructor(coords : THREE.Vector3) {
    this.coords = coords;
  }

  start(scene : THREE.Scene): void {
    this.scene = scene;

    this.map = new THREE.TextureLoader().load('/earthmap10k.jpg');
    this.map.magFilter = THREE.LinearFilter;
    this.map.minFilter = THREE.LinearFilter;
    this.map.generateMipmaps = true;
    this.map.wrapT = THREE.RepeatWrapping;
    this.map.wrapS = THREE.RepeatWrapping;

    this.bumpMap = new THREE.TextureLoader().load('/earthbump10k.jpg');
    this.bumpMap.magFilter = THREE.LinearFilter;
    this.bumpMap.minFilter = THREE.LinearFilter;
    this.bumpMap.wrapT = THREE.RepeatWrapping;
    this.bumpMap.wrapS = THREE.RepeatWrapping;

    this.roughMap = new THREE.TextureLoader().load('/earthspec10k.jpg');
    this.roughMap.magFilter = THREE.LinearFilter;
    this.roughMap.minFilter = THREE.LinearFilter;
    this.roughMap.wrapT = THREE.RepeatWrapping;
    this.roughMap.wrapS = THREE.RepeatWrapping;
    this.roughMap.generateMipmaps = true;

    this.cloudMap = new THREE.TextureLoader().load('/earthcloudmap.jpg');
    this.cloudMap.magFilter = THREE.LinearFilter;
    this.cloudMap.minFilter = THREE.LinearFilter;
    this.cloudMap.wrapT = THREE.RepeatWrapping;
    this.cloudMap.wrapS = THREE.RepeatWrapping;
    this.cloudMap.generateMipmaps = true;

    this.cloudMapTrans = new THREE.TextureLoader().load('/earthcloudmaptrans.jpg');
    this.cloudMapTrans.magFilter = THREE.LinearFilter;
    this.cloudMapTrans.minFilter = THREE.LinearFilter;
    this.cloudMapTrans.wrapT = THREE.RepeatWrapping;
    this.cloudMapTrans.wrapS = THREE.RepeatWrapping;
    this.cloudMapTrans.generateMipmaps = true;

    const geometry = new THREE.SphereGeometry(1, 100);
    const geometry2 = new THREE.SphereGeometry(1.01, 100);
    const material = new THREE.MeshPhysicalMaterial(
      {
        color: 0xffffff,
        map: this.map,
        bumpMap: this.bumpMap,
        bumpScale: 10,
        roughnessMap: this.roughMap
      }
    );

    const cloudMaterial = new THREE.MeshPhysicalMaterial(
      {
        color: 0xffffff,
        alphaMap: this.cloudMapTrans,
        transparent: true
      }
    );

    this.Earth = new THREE.Mesh(geometry, material);
    this.Clouds = new THREE.Mesh(geometry2, cloudMaterial);
    this.Earth.position.set(this.coords.x, this.coords.y, this.coords.z);
    this.Clouds.position.set(this.coords.x, this.coords.y, this.coords.z);
    this.scene.add(this.Earth);
    this.scene.add(this.Clouds);
  }

  update(delta: number): void {
    this.map.offset.x += 0.01 * delta;
    this.bumpMap.offset.x += 0.01 * delta;
    this.roughMap.offset.x += 0.01 * delta;
    this.cloudMap.offset.x += 0.015 * delta;
    this.cloudMapTrans.offset.x += 0.011 * delta;
  }

  keyboardEvent(event: KeyboardEvent): void {

  }

  mouseEvent(event: MouseEvent): void {
    }
}
