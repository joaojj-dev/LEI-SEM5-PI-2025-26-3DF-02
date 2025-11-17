/**
 * US 3.1.4 - Custom Toast Service
 * Creates visual toasts using pure HTML/CSS (no Material dependency)
 * Guaranteed to be visible
 */
import { Injectable, Renderer2, RendererFactory2 } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CustomToastService {
  private renderer: Renderer2;
  private toastContainer: HTMLElement | null = null;

  constructor(rendererFactory: RendererFactory2) {
    this.renderer = rendererFactory.createRenderer(null, null);
  }

  private ensureContainer(): HTMLElement {
    if (!this.toastContainer) {
      console.log('[CustomToastService] Creating toast container');
      this.toastContainer = this.renderer.createElement('div');
      this.renderer.setStyle(this.toastContainer, 'position', 'fixed');
      this.renderer.setStyle(this.toastContainer, 'top', '20px');
      this.renderer.setStyle(this.toastContainer, 'right', '20px');
      this.renderer.setStyle(this.toastContainer, 'z-index', '999999');
      this.renderer.setStyle(this.toastContainer, 'pointer-events', 'none');
      this.renderer.appendChild(document.body, this.toastContainer);
      console.log('[CustomToastService] Toast container created and appended to body');
      console.log('[CustomToastService] Container element:', this.toastContainer);
    }
    return this.toastContainer as HTMLElement;
  }

  private createToast(message: string, type: 'success' | 'error' | 'warning' | 'info', duration = 5000): void {
    console.log('[CustomToastService] createToast called with:', { message, type, duration });
    const container = this.ensureContainer();
    console.log('[CustomToastService] Container obtained:', container);
    const toast = this.renderer.createElement('div');
    console.log('[CustomToastService] Toast div created:', toast);

    this.renderer.setStyle(toast, 'background', this.getBackgroundColor(type));
    this.renderer.setStyle(toast, 'color', 'white');
    this.renderer.setStyle(toast, 'padding', '16px 24px');
    this.renderer.setStyle(toast, 'margin-bottom', '10px');
    this.renderer.setStyle(toast, 'border-radius', '4px');
    this.renderer.setStyle(toast, 'box-shadow', '0 4px 12px rgba(0,0,0,0.3)');
    this.renderer.setStyle(toast, 'display', 'flex');
    this.renderer.setStyle(toast, 'align-items', 'center');
    this.renderer.setStyle(toast, 'gap', '12px');
    this.renderer.setStyle(toast, 'min-width', '300px');
    this.renderer.setStyle(toast, 'max-width', '500px');
    this.renderer.setStyle(toast, 'pointer-events', 'auto');
    this.renderer.setStyle(toast, 'font-family', 'Arial, sans-serif');
    this.renderer.setStyle(toast, 'font-size', '14px');
    this.renderer.setStyle(toast, 'font-weight', '500');
    this.renderer.setStyle(toast, 'animation', 'slideInRight 0.3s ease-out');

    const icon = this.renderer.createElement('span');
    this.renderer.setProperty(icon, 'textContent', this.getIcon(type));
    this.renderer.setStyle(icon, 'font-size', '20px');
    this.renderer.appendChild(toast, icon);

    const messageEl = this.renderer.createElement('span');
    this.renderer.setProperty(messageEl, 'textContent', message);
    this.renderer.setStyle(messageEl, 'flex', '1');
    this.renderer.appendChild(toast, messageEl);

    const closeBtn = this.renderer.createElement('button');
    this.renderer.setProperty(closeBtn, 'textContent', '✕');
    this.renderer.setStyle(closeBtn, 'background', 'transparent');
    this.renderer.setStyle(closeBtn, 'border', 'none');
    this.renderer.setStyle(closeBtn, 'color', 'white');
    this.renderer.setStyle(closeBtn, 'font-size', '18px');
    this.renderer.setStyle(closeBtn, 'cursor', 'pointer');
    this.renderer.setStyle(closeBtn, 'padding', '0 4px');
    this.renderer.listen(closeBtn, 'click', () => this.removeToast(toast));
    this.renderer.appendChild(toast, closeBtn);

    this.renderer.appendChild(container, toast);
    console.log('[CustomToastService] Toast created:', { message, type });
    console.log('[CustomToastService] Toast appended to container. Toast element:', toast);
    console.log('[CustomToastService] Toast should now be visible on screen!');

    // Debug: verificar se está realmente no DOM
    console.log('[CustomToastService] Toast is in DOM:', document.body.contains(toast));
    console.log('[CustomToastService] Container is in DOM:', document.body.contains(container));

    setTimeout(() => this.removeToast(toast), duration);
  }

  private removeToast(toast: HTMLElement): void {
    this.renderer.setStyle(toast, 'animation', 'slideOutRight 0.3s ease-in');
    setTimeout(() => {
      if (toast.parentNode) {
        this.renderer.removeChild(toast.parentNode, toast);
      }
    }, 300);
  }

  private getBackgroundColor(type: string): string {
    switch (type) {
      case 'success': return '#4caf50';
      case 'error': return '#f44336';
      case 'warning': return '#ff9800';
      case 'info': return '#2196f3';
      default: return '#333';
    }
  }

  private getIcon(type: string): string {
    switch (type) {
      case 'success': return '✓';
      case 'error': return '✕';
      case 'warning': return '⚠';
      case 'info': return 'ℹ';
      default: return '•';
    }
  }

  showSuccess(message: string, duration?: number): void {
    this.createToast(message, 'success', duration);
  }

  showError(message: string, duration?: number): void {
    this.createToast(message, 'error', duration);
  }

  showWarning(message: string, duration?: number): void {
    this.createToast(message, 'warning', duration);
  }

  showInfo(message: string, duration?: number): void {
    this.createToast(message, 'info', duration);
  }
}

