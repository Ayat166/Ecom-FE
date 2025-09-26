import { Injectable } from '@angular/core';
import { Observable, from } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ImageStorageService {
  private readonly STORAGE_KEY = 'product_images';

  constructor() {}

  /**
   * Save image to local storage and return the data URL
   */
  saveImage(file: File): Observable<string> {
    return new Observable(observer => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        if (dataUrl) {
          // Generate a unique ID for the image
          const imageId = this.generateImageId();
          
          // Get existing images from storage
          const images = this.getStoredImages();
          
          // Add new image
          images[imageId] = dataUrl;
          
          // Save back to storage
          try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(images));
            observer.next(imageId);
            observer.complete();
          } catch (error) {
            observer.error(error);
          }
        } else {
          observer.error('Failed to read file');
        }
      };
      
      reader.onerror = () => {
        observer.error('Failed to read file');
      };
      
      reader.readAsDataURL(file);
    });
  }

  /**
   * Get image data URL by ID
   */
  getImage(imageId: string): string | null {
    const images = this.getStoredImages();
    return images[imageId] || null;
  }

  /**
   * Get all stored images
   */
  getStoredImages(): Record<string, string> {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch (error) {
      console.error('Error reading images from local storage:', error);
      return {};
    }
  }

  /**
   * Delete image by ID
   */
  deleteImage(imageId: string): void {
    const images = this.getStoredImages();
    delete images[imageId];
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(images));
  }

  /**
   * Clear all stored images
   */
  clearAllImages(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }

  /**
   * Generate a unique ID for images
   */
  private generateImageId(): string {
    return 'img_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  /**
   * Convert data URL to File object
   */
  dataUrlToFile(dataUrl: string, filename: string): File {
    const arr = dataUrl.split(',');
    const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/png';
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    
    return new File([u8arr], filename, { type: mime });
  }
}