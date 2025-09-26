import { Injectable } from '@angular/core';
import { ImageStorageService } from './image-storage.service';

@Injectable({ providedIn: 'root' })
export class ImageManagerService {
  constructor(private imageStorage: ImageStorageService) {}

  /**
   * Get image URL for a product, combining local storage and server images
   */
  getProductImageUrl(productId: string, serverImagePath?: string): string {
    // First check local storage
    const localImageId = this.getLocalImageId(productId);
    if (localImageId) {
      const localImageUrl = this.imageStorage.getImage(localImageId);
      if (localImageUrl) {
        return localImageUrl;
      }
    }
    
    // Fall back to server image path
    return serverImagePath || '/assets/placeholder.svg';
  }

  /**
   * Store image mapping between product ID and local storage image ID
   */
  storeImageMapping(productId: string, imageId: string): void {
    try {
      const mappingKey = 'product_image_mappings';
      const existingMappings = JSON.parse(localStorage.getItem(mappingKey) || '{}');
      existingMappings[productId] = imageId;
      localStorage.setItem(mappingKey, JSON.stringify(existingMappings));
    } catch (error) {
      console.error('Failed to store image mapping:', error);
    }
  }

  /**
   * Get local image ID for a product
   */
  getLocalImageId(productId: string): string | null {
    try {
      const mappingKey = 'product_image_mappings';
      const existingMappings = JSON.parse(localStorage.getItem(mappingKey) || '{}');
      return existingMappings[productId] || null;
    } catch (error) {
      console.error('Error reading image mapping:', error);
      return null;
    }
  }

  /**
   * Clean up orphaned images (images without corresponding mappings)
   */
  cleanupOrphanedImages(): void {
    try {
      const mappingKey = 'product_image_mappings';
      const existingMappings = JSON.parse(localStorage.getItem(mappingKey) || '{}');
      const storedImages = this.imageStorage.getStoredImages();
      
      // Get all image IDs that are referenced in mappings
      const referencedImageIds = new Set(Object.values(existingMappings));
      
      // Find orphaned images
      const orphanedImageIds = Object.keys(storedImages).filter(id => !referencedImageIds.has(id));
      
      // Delete orphaned images
      orphanedImageIds.forEach(imageId => {
        this.imageStorage.deleteImage(imageId);
      });
      
      if (orphanedImageIds.length > 0) {
        console.log(`Cleaned up ${orphanedImageIds.length} orphaned images`);
      }
    } catch (error) {
      console.error('Error during image cleanup:', error);
    }
  }

  /**
   * Get all stored images with their mappings
   */
  getAllImageData(): Array<{ productId: string; imageId: string; imageUrl: string }> {
    try {
      const mappingKey = 'product_image_mappings';
      const existingMappings = JSON.parse(localStorage.getItem(mappingKey) || '{}');
      const result = [];
      
      for (const [productId, imageId] of Object.entries(existingMappings)) {
        const imageUrl = this.imageStorage.getImage(imageId as string);
        if (imageUrl) {
          result.push({ productId, imageId: imageId as string, imageUrl });
        }
      }
      
      return result;
    } catch (error) {
      console.error('Error getting all image data:', error);
      return [];
    }
  }

  /**
   * Clear all image data (use with caution)
   */
  clearAllImageData(): void {
    try {
      // Clear mappings
      localStorage.removeItem('product_image_mappings');
      // Clear all images
      this.imageStorage.clearAllImages();
    } catch (error) {
      console.error('Error clearing all image data:', error);
    }
  }
}