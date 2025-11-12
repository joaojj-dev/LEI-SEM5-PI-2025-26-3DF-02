import * as THREE from 'three';
import {GLTF, GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

export class Ports{
  scene : THREE.Scene;

  private static loaderLoaded : boolean = false;
  static loader : GLTFLoader = new GLTFLoader();

  port : THREE.Mesh;

  constructor(scene : THREE.Scene) {
    this.scene = scene;

    Ports.loader.load( '/red_shipping_container/scene.gltf', this.onLoad.bind(this));
  }

  static loadLoader():void {
    if (Ports.loaderLoaded) {
      return;
    }
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath( 'three/examples/jsm/libs/draco/' );
    Ports.loader.setDRACOLoader( dracoLoader );
    Ports.loaderLoaded = true;
  }

  onLoad(gltf : GLTF) : void{
    gltf.scene.position.set(0, 5, 0);
    this.scene.add( gltf.scene );
  }
}
