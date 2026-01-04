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
  private camera: THREE.Camera | null;
  private initializedObjects = new WeakSet<ThreeObject>();

  @Input() public objects: ThreeObject[] = [];

  @Input() public size: { width: number; height: number } = { width: 0, height: 0 };

  private focused: boolean = false;

  public constructor(private engServ: EngineService) {}

  public ngOnInit(): void {
    this.rendererCanvas.nativeElement.width = this.size.width;
    this.rendererCanvas.nativeElement.height = this.size.height;
    this.engServ.createScene(this.rendererCanvas, this.size);
    this.scene = this.engServ.getScene();
    this.camera = null;

    this.Init();

    window.addEventListener('resize', () => {
      this.resize();
    });

    this.engServ.setUpdate(this.update, this);
    this.engServ.animate();
  }

  public UpdateCamera(camera: THREE.Camera): void {
    this.camera = camera;
    this.engServ.setCamera(camera);
    // Notify objects that camera changed so they can adapt lights/shadow volumes
    this.objects.forEach((object) => {
      if (object.onCameraChanged) {
        object.onCameraChanged!(camera);
      }
    });
  }

  private initObject(object: ThreeObject): void {
    if (this.initializedObjects.has(object)) return;
    object.cameraUpdater = this.UpdateCamera.bind(this);
    object.start(this.scene, this.rendererCanvas);
    object.sizeUpdate(this.size);
    if (this.camera && object.onCameraChanged) {
      object.onCameraChanged(this.camera);
    }
    this.initializedObjects.add(object);
  }

  private ensureObjectsInitialized(): void {
    this.objects.forEach((object) => {
      this.initObject(object);
    });
  }

  public Init(): void {
    this.ensureObjectsInitialized();
  }

  public update(delta: number): void {
    this.ensureObjectsInitialized();
    this.objects.forEach((object) => {
      object.update(delta);
    })
  }

  public keyboardEvent(event: KeyboardEvent): void {
    event.stopPropagation();
    event.preventDefault();
    this.objects.forEach((object) => {
      object.keyboardEvent(event);
    })
  }

  public mouseEvent(event: MouseEvent): void {
    this.objects.forEach((object) => {
      object.mouseEvent(event);
    })
  }

  public mouseDown(event: MouseEvent): void {
    this.objects.forEach((object) => {
      object.mouseDown(event);
    })
  }

  public mouseUp(event: MouseEvent): void {
    this.objects.forEach((object) => {
      object.mouseUp(event);
    })
  }

  onCanvasFocus() {
    this.focused = true;

    this.objects.forEach((object) => {
      if (object.onFocus) {
        object.onFocus();
      }
    })
  }

  onCanvasBlur() {
    this.focused = false;

    this.objects.forEach((object) => {
      if (object.onBlur) {
        object.onBlur();
      }
    })
  }

  public resize(): void {
    this.engServ.resize(this.size);
    this.objects.forEach((object) => {
      object.sizeUpdate(this.size);
    })
  }

  @HostListener('window:keydown', ['$event'])
  onWindowKeydown(event: KeyboardEvent): void {
    if (!this.focused) return;
    this.keyboardEvent(event);
  }

  @HostListener('window:keyup', ['$event'])
  onWindowKeyUp(event: KeyboardEvent): void {
    if (!this.focused) return;
    this.keyboardEvent(event);
  }

}
