import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import * as THREE from 'three';
import { environment } from '../../environments/environment';

export interface TextureMapConfig {
  colorMap?: string;
  roughnessMap?: string;
  bumpMap?: string;
  normalMap?: string;
}

export interface MaterialConfig {
  type: 'standard' | 'basic' | 'phong' | 'physical';
  color?: string | number;
  roughness?: number;
  metalness?: number;
  emissive?: string | number;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
  textures?: TextureMapConfig;
}

export interface ObjectMaterialConfig {
  objectType: 'dock' | 'vessel' | 'storageArea' | 'crane';
  objectId?: string | number;
  materials: {
    [componentName: string]: MaterialConfig;
  };
}

@Injectable({ providedIn: 'root' })
export class TextureConfigService {
  private apiUrl = environment.apiUrl;
  private textureLoader = new THREE.TextureLoader();

  // Cache for loaded textures to improve performance
  private textureCache = new Map<string, THREE.Texture>();

  constructor(private http: HttpClient) {}

  /**
   * Get material configuration for a specific object type from backend
   */
  getMaterialConfig(objectType: string, objectId?: string | number): Observable<ObjectMaterialConfig> {
    const url = objectId
      ? `${this.apiUrl}/materials/${objectType}/${objectId}`
      : `${this.apiUrl}/materials/${objectType}`;

    return this.http.get<ObjectMaterialConfig>(url).pipe(
      catchError(err => {
        console.warn(`[TextureConfig] Failed to load material config for ${objectType}, using defaults:`, err);
        return of(this.getDefaultMaterialConfig(objectType));
      })
    );
  }

  /**
   * Load a texture with caching
   */
  loadTexture(url: string): Promise<THREE.Texture> {
    if (this.textureCache.has(url)) {
      return Promise.resolve(this.textureCache.get(url)!);
    }

    return new Promise((resolve, reject) => {
      this.textureLoader.load(
        url,
        (texture) => {
          this.textureCache.set(url, texture);
          resolve(texture);
        },
        undefined,
        (error) => {
          console.error(`[TextureConfig] Failed to load texture: ${url}`, error);
          reject(error);
        }
      );
    });
  }

  /**
   * Create a THREE.js material from configuration
   */
  async createMaterial(config: MaterialConfig): Promise<THREE.Material> {
    const materialParams: any = {
      color: config.color !== undefined ? this.parseColor(config.color) : 0xffffff,
      roughness: config.roughness ?? 0.5,
      metalness: config.metalness ?? 0.5,
    };

    if (config.emissive !== undefined) {
      materialParams.emissive = this.parseColor(config.emissive);
      materialParams.emissiveIntensity = config.emissiveIntensity ?? 1;
    }

    if (config.transparent !== undefined) {
      materialParams.transparent = config.transparent;
      materialParams.opacity = config.opacity ?? 1;
    }

    // Load textures if specified
    if (config.textures) {
      const texturePromises: Promise<void>[] = [];

      if (config.textures.colorMap) {
        texturePromises.push(
          this.loadTexture(config.textures.colorMap)
            .then(tex => { materialParams.map = tex; })
            .catch(() => {})
        );
      }

      if (config.textures.roughnessMap) {
        texturePromises.push(
          this.loadTexture(config.textures.roughnessMap)
            .then(tex => { materialParams.roughnessMap = tex; })
            .catch(() => {})
        );
      }

      if (config.textures.bumpMap) {
        texturePromises.push(
          this.loadTexture(config.textures.bumpMap)
            .then(tex => {
              materialParams.bumpMap = tex;
              materialParams.bumpScale = 0.5;
            })
            .catch(() => {})
        );
      }

      if (config.textures.normalMap) {
        texturePromises.push(
          this.loadTexture(config.textures.normalMap)
            .then(tex => { materialParams.normalMap = tex; })
            .catch(() => {})
        );
      }

      await Promise.all(texturePromises);
    }

    // Create material based on type
    switch (config.type) {
      case 'standard':
        return new THREE.MeshStandardMaterial(materialParams);
      case 'physical':
        return new THREE.MeshPhysicalMaterial(materialParams);
      case 'phong':
        return new THREE.MeshPhongMaterial(materialParams);
      case 'basic':
        return new THREE.MeshBasicMaterial(materialParams);
      default:
        return new THREE.MeshStandardMaterial(materialParams);
    }
  }

  /**
   * Create a procedural texture for fallback scenarios
   */
  createProceduralTexture(type: string, options?: any): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = options?.width || 512;
    canvas.height = options?.height || 512;
    const ctx = canvas.getContext('2d')!;

    switch (type) {
      case 'wood':
        return this.createWoodTexture(ctx, canvas, options);
      case 'metal':
        return this.createMetalTexture(ctx, canvas, options);
      case 'concrete':
        return this.createConcreteTexture(ctx, canvas, options);
      case 'rust':
        return this.createRustTexture(ctx, canvas, options);
      default:
        ctx.fillStyle = options?.color || '#cccccc';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        return new THREE.CanvasTexture(canvas);
    }
  }

  private createWoodTexture(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, options?: any): THREE.CanvasTexture {
    const baseColor = options?.baseColor || '#5c3317';
    const grainColor = options?.grainColor || '#4a2511';

    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = grainColor;
    ctx.lineWidth = 3;
    for (let i = 0; i < canvas.height; i += 8) {
      ctx.beginPath();
      ctx.moveTo(0, i + Math.random() * 4 - 2);
      ctx.lineTo(canvas.width, i + Math.random() * 4 - 2);
      ctx.stroke();
    }

    return new THREE.CanvasTexture(canvas);
  }

  private createMetalTexture(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, options?: any): THREE.CanvasTexture {
    const baseColor = options?.baseColor || '#888888';
    const panelColor = options?.panelColor || '#666666';

    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = panelColor;
    ctx.lineWidth = 4;
    for (let i = 0; i < canvas.width; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, canvas.height);
      ctx.stroke();
    }

    ctx.fillStyle = '#555555';
    for (let x = 16; x < canvas.width; x += 64) {
      for (let y = 32; y < canvas.height; y += 48) {
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    return new THREE.CanvasTexture(canvas);
  }

  private createConcreteTexture(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, options?: any): THREE.CanvasTexture {
    const baseColor = options?.baseColor || '#d0d0d0';

    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Add noise for concrete texture
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < imageData.data.length; i += 4) {
      const noise = Math.random() * 30 - 15;
      imageData.data[i] += noise;     // R
      imageData.data[i + 1] += noise; // G
      imageData.data[i + 2] += noise; // B
    }
    ctx.putImageData(imageData, 0, 0);

    return new THREE.CanvasTexture(canvas);
  }

  private createRustTexture(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, options?: any): THREE.CanvasTexture {
    const baseColor = options?.baseColor || '#b7410e';
    const rustColor = options?.rustColor || '#8b3a0e';

    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Add rust spots
    ctx.fillStyle = rustColor;
    for (let i = 0; i < 100; i++) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      const radius = Math.random() * 20 + 5;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    return new THREE.CanvasTexture(canvas);
  }

  private parseColor(color: string | number): number {
    if (typeof color === 'number') {
      return color;
    }
    if (color.startsWith('#')) {
      return parseInt(color.substring(1), 16);
    }
    return parseInt(color, 16);
  }

  /**
   * Default material configurations for each object type
   */
  private getDefaultMaterialConfig(objectType: string): ObjectMaterialConfig {
    switch (objectType) {
      case 'dock':
        return {
          objectType: 'dock',
          materials: {
            platform: {
              type: 'standard',
              color: '#5c3317',
              roughness: 0.8,
              metalness: 0.1
            },
            pillar: {
              type: 'standard',
              color: '#3d2817',
              roughness: 0.9,
              metalness: 0.1
            },
            guideLine: {
              type: 'standard',
              color: '#ffcc00',
              roughness: 0.3,
              metalness: 0.6
            },
            bollard: {
              type: 'standard',
              color: '#444444',
              roughness: 0.7,
              metalness: 0.9
            }
          }
        };

      case 'storageArea':
        return {
          objectType: 'storageArea',
          materials: {
            walls: {
              type: 'standard',
              color: '#7c7c7c',
              roughness: 0.6,
              metalness: 0.4
            },
            roof: {
              type: 'standard',
              color: '#8b0000',
              roughness: 0.7,
              metalness: 0.2
            },
            door: {
              type: 'standard',
              color: '#3d2817',
              roughness: 0.8,
              metalness: 0.1
            },
            window: {
              type: 'standard',
              color: '#87ceeb',
              roughness: 0.1,
              metalness: 0.9,
              transparent: true,
              opacity: 0.6
            }
          }
        };

      case 'vessel':
        return {
          objectType: 'vessel',
          materials: {
            hull: {
              type: 'standard',
              color: '#2c3e50',
              roughness: 0.6,
              metalness: 0.8
            },
            deck: {
              type: 'standard',
              color: '#95a5a6',
              roughness: 0.7,
              metalness: 0.3
            },
            cabin: {
              type: 'standard',
              color: '#ecf0f1',
              roughness: 0.5,
              metalness: 0.2
            }
          }
        };

      case 'crane':
        return {
          objectType: 'crane',
          materials: {
            structure: {
              type: 'standard',
              color: '#ff6b00',
              roughness: 0.5,
              metalness: 0.7
            },
            cable: {
              type: 'standard',
              color: '#333333',
              roughness: 0.4,
              metalness: 0.9
            },
            hook: {
              type: 'standard',
              color: '#ffff00',
              roughness: 0.3,
              metalness: 0.8
            }
          }
        };

      default:
        return {
          objectType: objectType as any,
          materials: {
            default: {
              type: 'standard',
              color: '#cccccc',
              roughness: 0.5,
              metalness: 0.5
            }
          }
        };
    }
  }
}

