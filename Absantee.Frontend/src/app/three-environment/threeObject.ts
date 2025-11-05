import * as THREE from 'three';

export interface ThreeObject {
  scene: THREE.Scene;

  start : (scene: THREE.Scene) => void;
  update : (delta: number) => void;

  keyboardEvent : (event: KeyboardEvent) => void;
  mouseEvent : (event: MouseEvent) => void;
}
