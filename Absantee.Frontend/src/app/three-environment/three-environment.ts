import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  Input,
  OnInit,
  ViewChild,
  ViewEncapsulation
} from '@angular/core';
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

  @Input() public size: { width: number; height: number } = { width: 0, height: 0 };

  private focused: boolean = false;

  public constructor(private engServ: EngineService) {}

  public ngOnInit(): void {
    this.rendererCanvas.nativeElement.width = this.size.width;
    this.rendererCanvas.nativeElement.height = this.size.height;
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
    this.objects.forEach((object) => {
      object.keyboardEvent(event);
    })
  }

  public mouseEvent(event: MouseEvent): void {
    this.objects.forEach((object) => {
      object.mouseEvent(event);
    })
  }

  onCanvasFocus() {
    this.focused = true;
    console.log('onCanvasFocus');
  }

  onCanvasBlur() {
    this.focused = false;
    console.log('onCanvasBlur');
  }

  @HostListener('window:keydown', ['$event'])
  onWindowKeydown(event: KeyboardEvent): void {
    if (!this.focused) return;
    this.keyboardEvent(event);
  }

}
