import * as THREE from 'three';
import { OperationalStatus } from '../models/operational-status.model';

/**
 * Status indicator displayed above vessels showing operational state
 * Uses a sprite (billboard) that always faces the camera
 */
export class VesselStatusIndicator {
  private sprite: THREE.Sprite;
  private canvas: HTMLCanvasElement;
  private context: CanvasRenderingContext2D;
  private currentStatus: OperationalStatus = 'waiting';

  constructor() {
    // Create canvas for drawing status icon
    this.canvas = document.createElement('canvas');
    this.canvas.width = 256;
    this.canvas.height = 256;
    this.context = this.canvas.getContext('2d')!;

    // Create sprite material with canvas texture
    const texture = new THREE.CanvasTexture(this.canvas);
    texture.needsUpdate = true;

    const material = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthTest: true,
      depthWrite: false
    });

    this.sprite = new THREE.Sprite(material);
    this.sprite.scale.set(8, 8, 1); // Size of the indicator

    // Draw initial status
    this.updateStatus('waiting');
  }

  /**
   * Update the status indicator with new operational status
   */
  updateStatus(status: OperationalStatus): void {
    this.currentStatus = status;
    this.redraw();
  }

  /**
   * Set position above the vessel
   */
  setPosition(x: number, y: number, z: number): void {
    this.sprite.position.set(x, y + 15, z); // 15 units above vessel
  }

  /**
   * Get the Three.js sprite object to add to scene
   */
  getSprite(): THREE.Sprite {
    return this.sprite;
  }

  /**
   * Redraw the canvas with current status
   */
  private redraw(): void {
    const ctx = this.context;
    const size = this.canvas.width;

    // Clear canvas
    ctx.clearRect(0, 0, size, size);

    // Get status configuration
    const config = this.getStatusConfig(this.currentStatus);

    // Draw circular background
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 10, 0, Math.PI * 2);
    ctx.fillStyle = config.backgroundColor;
    ctx.fill();
    ctx.strokeStyle = config.borderColor;
    ctx.lineWidth = 8;
    ctx.stroke();

    // Draw icon/emoji
    ctx.font = 'bold 120px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(config.icon, size / 2, size / 2);

    // Update texture
    const material = this.sprite.material as THREE.SpriteMaterial;
    if (material.map) {
      material.map.needsUpdate = true;
    }
  }

  /**
   * Get visual configuration for each status
   */
  private getStatusConfig(status: OperationalStatus) {
    switch (status) {
      case 'waiting':
        return {
          icon: '⏳',
          backgroundColor: 'rgba(59, 130, 246, 0.9)', // Blue
          borderColor: '#1E40AF'
        };
      case 'loading':
        return {
          icon: '📦',
          backgroundColor: 'rgba(16, 185, 129, 0.9)', // Green
          borderColor: '#047857'
        };
      case 'unloading':
        return {
          icon: '📤',
          backgroundColor: 'rgba(245, 158, 11, 0.9)', // Orange
          borderColor: '#B45309'
        };
      case 'loading-unloading':
        return {
          icon: '🔄',
          backgroundColor: 'rgba(239, 68, 68, 0.9)', // Red
          borderColor: '#B91C1C'
        };
      case 'idle':
        return {
          icon: '⚓',
          backgroundColor: 'rgba(107, 114, 128, 0.9)', // Gray
          borderColor: '#374151'
        };
      default:
        return {
          icon: '❓',
          backgroundColor: 'rgba(156, 163, 175, 0.9)',
          borderColor: '#6B7280'
        };
    }
  }

  /**
   * Remove from scene and cleanup
   */
  dispose(): void {
    const material = this.sprite.material as THREE.SpriteMaterial;
    if (material.map) {
      material.map.dispose();
    }
    material.dispose();
  }
}

