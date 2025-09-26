import { TestBed } from '@angular/core/testing';
import { ImageManagerService } from './image-manager.service';
import { ImageStorageService } from './image-storage.service';
import { of } from 'rxjs';

describe('ImageManagerService', () => {
  let service: ImageManagerService;
  let imageStorageService: jest.Mocked<ImageStorageService>;

  beforeEach(() => {
    imageStorageService = {
      saveImage: jest.fn(),
      getImage: jest.fn(),
      deleteImage: jest.fn(),
      clearAllImages: jest.fn(),
      getStoredImages: jest.fn(),
      dataUrlToFile: jest.fn()
    } as unknown as jest.Mocked<ImageStorageService>;

    TestBed.configureTestingModule({
      providers: [
        ImageManagerService,
        { provide: ImageStorageService, useValue: imageStorageService }
      ]
    });

    service = TestBed.inject(ImageManagerService);
    
    // Clear localStorage before each test
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Image URL Management', () => {
    it('should return local storage URL when image exists locally', () => {
      const productId = 'product123';
      const localImageId = 'localImage456';
      const localImageData = 'data:image/png;base64,testdata';
      
      // Set up local storage
      localStorage.setItem('product_image_mappings', JSON.stringify({
        [productId]: localImageId
      }));
      imageStorageService.getImage.mockReturnValue(localImageData);
      
      const result = service.getProductImageUrl(productId, '/server/path.jpg');
      
      expect(result).toBe(localImageData);
      expect(imageStorageService.getImage).toHaveBeenCalledWith(localImageId);
    });

    it('should return server URL when no local image exists', () => {
      const productId = 'product123';
      const serverPath = '/server/path.jpg';
      
      // No local storage mapping
      const result = service.getProductImageUrl(productId, serverPath);
      
      expect(result).toBe(serverPath);
      expect(imageStorageService.getImage).not.toHaveBeenCalled();
    });

    it('should return placeholder when local image is corrupted', () => {
      const productId = 'product123';
      const localImageId = 'localImage456';
      
      // Set up local storage
      localStorage.setItem('product_image_mappings', JSON.stringify({
        [productId]: localImageId
      }));
      imageStorageService.getImage.mockReturnValue(null);
      
      const result = service.getProductImageUrl(productId, '/server/path.jpg');
      
      expect(result).toBe('/server/path.jpg'); // Should return server path when local image is null
      expect(imageStorageService.getImage).toHaveBeenCalledWith(localImageId);
    });

    it('should return placeholder when local storage is corrupted', () => {
      const productId = 'product123';
      
      // Corrupt local storage
      localStorage.setItem('product_image_mappings', 'invalid-json');
      
      const result = service.getProductImageUrl(productId); // No server path provided
      
      expect(result).toBe('/assets/placeholder.svg'); // Should return placeholder when no server path
    });
  });

  describe('Image Mapping Management', () => {
    it('should store image mapping', () => {
      const productId = 'product123';
      const imageId = 'image456';
      
      service.storeImageMapping(productId, imageId);
      
      const mappings = JSON.parse(localStorage.getItem('product_image_mappings') || '{}');
      expect(mappings[productId]).toBe(imageId);
    });

    it('should get local image ID', () => {
      const productId = 'product123';
      const imageId = 'image456';
      
      localStorage.setItem('product_image_mappings', JSON.stringify({
        [productId]: imageId
      }));
      
      const result = service.getLocalImageId(productId);
      
      expect(result).toBe(imageId);
    });

    it('should return null for non-existent product ID', () => {
      const productId = 'nonexistent';
      
      const result = service.getLocalImageId(productId);
      
      expect(result).toBeNull();
    });

    it('should handle corrupted mapping data', () => {
      const productId = 'product123';
      
      localStorage.setItem('product_image_mappings', 'invalid json');
      
      const result = service.getLocalImageId(productId);
      
      expect(result).toBeNull();
    });
  });

  describe('Image Cleanup', () => {
    it('should clean up orphaned images', () => {
      const productId = 'product123';
      const imageId = 'image456';
      const unusedImageId = 'unusedImage789';
      
      // Set up mappings
      localStorage.setItem('product_image_mappings', JSON.stringify({
        [productId]: imageId
      }));
      
      // Mock the getStoredImages method to return the test data
      imageStorageService.getStoredImages.mockReturnValue({
        [imageId]: 'data:image/png;base64,valid',
        [unusedImageId]: 'data:image/png;base64,unused'
      });
      
      service.cleanupOrphanedImages();
      
      // Should delete the unused image
      expect(imageStorageService.deleteImage).toHaveBeenCalledWith(unusedImageId);
      expect(imageStorageService.deleteImage).not.toHaveBeenCalledWith(imageId);
    });

    it('should handle cleanup with no images', () => {
      service.cleanupOrphanedImages();
      
      expect(imageStorageService.deleteImage).not.toHaveBeenCalled();
    });

    it('should handle cleanup with corrupted data', () => {
      localStorage.setItem('product_image_mappings', 'invalid json');
      localStorage.setItem('product_images', 'invalid json');
      
      service.cleanupOrphanedImages();
      
      // Should not throw error
      expect(imageStorageService.deleteImage).not.toHaveBeenCalled();
    });
  });

  describe('Utility Methods', () => {
    it('should get all image data', () => {
      const mappings = { 'product1': 'image1' };
      const images = { 'image1': 'data:image/png;base64,test' };
      
      localStorage.setItem('product_image_mappings', JSON.stringify(mappings));
      localStorage.setItem('product_images', JSON.stringify(images));
      
      // Mock the imageStorageService.getImage to return the correct data
      imageStorageService.getImage.mockReturnValue('data:image/png;base64,test');
      
      const result = service.getAllImageData();
      
      expect(result).toEqual([{
        productId: 'product1',
        imageId: 'image1',
        imageUrl: 'data:image/png;base64,test'
      }]);
    });

    it('should clear all image data', () => {
      // Set up some data
      localStorage.setItem('product_image_mappings', JSON.stringify({ 'product1': 'image1' }));
      localStorage.setItem('product_images', JSON.stringify({ 'image1': 'data:image/png;base64,test' }));
      
      service.clearAllImageData();
      
      expect(localStorage.getItem('product_image_mappings')).toBeNull();
      expect(imageStorageService.clearAllImages).toHaveBeenCalled();
      // Note: product_images is cleared by imageStorageService.clearAllImages(), 
      // but since it's mocked, we just verify the mock was called
    });

    it('should handle utility methods with corrupted data', () => {
      localStorage.setItem('product_image_mappings', 'invalid json');
      localStorage.setItem('product_images', 'invalid json');
      
      const result = service.getAllImageData();
      
      expect(result).toEqual([]);
    });
  });
});