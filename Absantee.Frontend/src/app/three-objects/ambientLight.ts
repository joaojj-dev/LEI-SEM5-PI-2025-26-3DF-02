import * as THREE from 'three';
import { ThreeObject } from '../three-environment/threeObject';
import {ElementRef} from '@angular/core';
import {ThreeEnvironment} from '../three-environment/three-environment';
import {enableShadows} from './shadow-helper';

export class AmbientLight implements ThreeObject {
  onFocus: () => void;
  onBlur: () => void;
  scene: THREE.Scene;
  cameraUpdater : ((camera: THREE.Camera) => void);
  onCameraChanged?: (camera: THREE.Camera) => void;

  ambientLight: THREE.AmbientLight;
  hemiLight: THREE.HemisphereLight;
  directionalLight: THREE.DirectionalLight;

  private shadowMapSize = 2048;
  private sunDirection = new THREE.Vector3(1, 1.4, 1).normalize();
  private sunDistance = 140;

  start(scene : THREE.Scene, canvas: ElementRef<HTMLCanvasElement>): void {
    this.scene = scene;

    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.3); // Increased slightly for better base visibility
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(0xffffee, 0x444455, 0.2); // Increased for better ambient occlusion
    this.hemiLight.position.copy(this.sunDirection).multiplyScalar(this.sunDistance);
    this.scene.add(this.hemiLight);

    this.directionalLight = new THREE.DirectionalLight(0xffffff, 1.2); // Increased for stronger shadows
    // Position light from above at an angle for better shadow visibility
    this.directionalLight.position.copy(this.sunDirection).multiplyScalar(this.sunDistance);
    this.directionalLight.castShadow = true;

    this.directionalLight.shadow.mapSize.width = this.shadowMapSize;
    this.directionalLight.shadow.mapSize.height = this.shadowMapSize;
    this.directionalLight.shadow.bias = -0.0005;
    this.directionalLight.shadow.normalBias = 0.02;
    (this.directionalLight.shadow as THREE.LightShadow).radius = 3;

    const ortSize = 100;
    const shadowCamera = this.directionalLight.shadow.camera as THREE.OrthographicCamera;
    shadowCamera.left = -ortSize;
    shadowCamera.right = ortSize;
    shadowCamera.top = ortSize;
    shadowCamera.bottom = -ortSize;
    shadowCamera.near = 0.5;
    shadowCamera.far = ortSize * 3;
    shadowCamera.updateProjectionMatrix();

    // Target at scene center by default (keeps illumination coherent across camera angles)
    this.scene.add(this.directionalLight);
    this.scene.add(this.directionalLight.target);
    this.updateDirectionalAnchor(new THREE.Vector3(0, 0, 0));

    // Implement camera change hook so the environment can call this to keep lighting consistent
    this.onCameraChanged = (camera: THREE.Camera) => {
      if (!camera) return;

      const camPos = new THREE.Vector3();
      camera.getWorldPosition(camPos);

      // Keep light direction fixed; move light/target together so shadows stay aligned with the sun
      const anchor = new THREE.Vector3(camPos.x, 0, camPos.z);
      this.updateDirectionalAnchor(anchor);

      // Update shadow camera frustum to cover area around scene center proportional to camera distance
      const sc = this.directionalLight.shadow.camera as THREE.OrthographicCamera;
      const shadowSize = Math.min(Math.max(anchor.length(), 60), 140); // Adjusted for larger scene
      sc.left = -shadowSize;
      sc.right = shadowSize;
      sc.top = shadowSize;
      sc.bottom = -shadowSize;
      sc.far = shadowSize * 3; // Adjusted for better shadow coverage
      sc.updateProjectionMatrix();
      (this.directionalLight.shadow as THREE.LightShadow).needsUpdate = true;
    };

    ThreeEnvironment.getGLTFLoader().load('/sun/scene.gltf', this.onLoad.bind(this));

  }

  private updateDirectionalAnchor(anchor: THREE.Vector3) {
    if (!this.directionalLight) return;

    this.directionalLight.target.position.copy(anchor);
    this.directionalLight.position.copy(
      anchor.clone().add(this.sunDirection.clone().multiplyScalar(this.sunDistance))
    );
    this.directionalLight.target.updateMatrixWorld();
    this.directionalLight.updateMatrixWorld();
  }

  sunModel : THREE.Object3D;
  sunLoaded : boolean = false;

  onLoad(gltf: any): void {
    this.sunLoaded = true;
    this.sunModel = gltf.scene;
    this.sunModel.scale.set(0.5, 0.5, 0.5);
    this.sunModel.position.copy(this.sunDirection).multiplyScalar(10);
    enableShadows(this.sunModel, { cast: false, receive: false });
    this.directionalLight.add(this.sunModel);
  }

  update(delta: number): void {
    if (!this.sunLoaded) return;
    this.sunModel.rotateY(delta * (1 / 60));
  }

  keyboardEvent(event: KeyboardEvent): void {

  }

  mouseEvent(event: MouseEvent): void {

  }

  sizeUpdate(newSize: { width: number; height: number }): void {
    // Adjust shadow map resolution based on canvas size to balance perf/quality
    const area = newSize.width * newSize.height;
    let desired = 1024;
    if (area < 800 * 600) desired = 512;
    if (area < 400 * 300) desired = 256;

    if (desired !== this.shadowMapSize) {
      this.shadowMapSize = desired;
      if (this.directionalLight && this.directionalLight.shadow) {
        this.directionalLight.shadow.mapSize.width = desired;
        this.directionalLight.shadow.mapSize.height = desired;
        // dispose previous shadow map if present so WebGL alloc updates
        if (this.directionalLight.shadow.map) {
          this.directionalLight.shadow.map.dispose();
        }
      }
    }

    // Also scale shadow camera frustum proportionally to keep shadows stable across zooms
    if (this.directionalLight && this.directionalLight.shadow) {
      const cam = this.directionalLight.shadow.camera as THREE.OrthographicCamera;
      const base = 10;
      const scale = Math.max(1, Math.min(4, Math.max(newSize.width, newSize.height) / 800));
      cam.left = -base * scale;
      cam.right = base * scale;
      cam.top = base * scale;
      cam.bottom = -base * scale;
      cam.far = base * scale * 6;
      cam.updateProjectionMatrix();
    }
  }

  mouseDown(event: MouseEvent): void {
  }

  mouseUp(event: MouseEvent): void {
  }
}
