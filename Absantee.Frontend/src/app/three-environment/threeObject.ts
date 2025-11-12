import * as THREE from 'three';
import {ElementRef} from '@angular/core';

export interface ThreeObject {
  scene: THREE.Scene;
  cameraUpdater : ((camera: THREE.Camera) => void);

  start : (scene: THREE.Scene, canvas : ElementRef<HTMLCanvasElement>) => void;
  update : (delta: number) => void;

  keyboardEvent : (event: KeyboardEvent) => void;
  mouseEvent : (event: MouseEvent) => void;
  mouseUp : (event: MouseEvent) => void;
  mouseDown : (event: MouseEvent) => void;

  onFocus: () => void;

  onBlur: () => void;

  sizeUpdate: (newSize: { width: number; height: number }) => void;

  // Optional hook that will be called when the active camera changes in the environment
  onCameraChanged?: (camera: THREE.Camera) => void;
}
