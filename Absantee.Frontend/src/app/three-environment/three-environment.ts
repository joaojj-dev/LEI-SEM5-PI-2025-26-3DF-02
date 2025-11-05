import {ChangeDetectionStrategy, Component, ElementRef, Input, OnInit, ViewChild, ViewEncapsulation} from '@angular/core';
import * as THREE from 'three';
import { EngineService } from './three.service';
import { ThreeObject } from './threeObject';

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

  @Input() public objects: ThreeObject[] = [];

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
    this.scene.add(this.camera);
    this.objects.forEach((object) => {
      object.start(this.scene);
    })
  }

  public update(delta: number): void {
    this.objects.forEach((object) => {
      object.update(delta);
    })
  }

  public keyboardEvent(event: KeyboardEvent): void {
    console.log('key')
    this.objects.forEach((object) => {
      object.keyboardEvent(event);
    })
  }
}
