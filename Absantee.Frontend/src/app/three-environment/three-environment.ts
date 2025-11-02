import {ChangeDetectionStrategy, Component, ElementRef, Input, OnInit, ViewChild, ViewEncapsulation} from '@angular/core';
import * as THREE from 'three';
import { EngineService } from './three.service';

@Component({
  selector: 'app-three-environment',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './three-environment.html'
})
export class ThreeEnvironment implements OnInit {

  @ViewChild('rendererCanvas', {static: true})
  public rendererCanvas: ElementRef<HTMLCanvasElement>;

  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private light: THREE.AmbientLight;
  private cube: THREE.Mesh;

  public constructor(private engServ: EngineService) {}

  public ngOnInit(): void {
    this.engServ.createScene(this.rendererCanvas);
    this.scene = this.engServ.getScene();
    this.camera = this.engServ.getCamera();

    this.Init();

    this.engServ.setUpdate(this.update, this);
    this.engServ.animate();
  }

  public Init(): void {
    // soft white light
    this.light = new THREE.AmbientLight(0x404040);
    this.light.position.z = 10;
    this.scene.add(this.light);

    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshBasicMaterial({color: 0x00ff00});
    this.cube = new THREE.Mesh(geometry, material);
    this.scene.add(this.cube);
  }

  public update() {
    this.cube.rotation.x += 0.01;
    this.cube.rotation.y += 0.01;
  }
}
