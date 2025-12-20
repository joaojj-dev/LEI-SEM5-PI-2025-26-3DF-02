import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export class ModelLoader {
  private static instance: GLTFLoader;

  public static getGLTFLoader(): GLTFLoader {
    if (!ModelLoader.instance) {
      ModelLoader.instance = new GLTFLoader();
    }
    return ModelLoader.instance;
  }
}

