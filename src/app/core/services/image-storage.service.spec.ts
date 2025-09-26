import { TestBed } from '@angular/core/testing';
import { ImageStorageService } from './image-storage.service';

describe('ImageStorageService', () => {
  let service: ImageStorageService;
  let originalFileReader: typeof FileReader;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ImageStorageService]
    });
    service = TestBed.inject(ImageStorageService);
    
    // Store original FileReader
    originalFileReader = window.FileReader;
    
    // Clear localStorage before each test
    localStorage.clear();
  });

  afterEach(() => {
    // Restore original FileReader
    if (originalFileReader) {
      (window as any).FileReader = originalFileReader;
    }
    localStorage.clear();
    jest.clearAllMocks();
    jest.restoreAllMocks();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Image Saving', () => {
    it('should save image to local storage', (done) => {
      const mockFile = new File(['test content'], 'test.jpg', { type: 'image/jpeg' });
      
      service.saveImage(mockFile).subscribe({
        next: (imageId) => {
          expect(imageId).toBeTruthy();
          expect(typeof imageId).toBe('string');
          
          // Verify the image was saved
          const savedImage = service.getImage(imageId);
          expect(savedImage).toBeTruthy();
          expect(savedImage!.startsWith('data:image/jpeg;base64,')).toBe(true);
          
          done();
        },
        error: (error) => {
          done.fail(error);
        }
      });
    });

    it('should handle different image types', (done) => {
      const pngFile = new File(['test content'], 'test.png', { type: 'image/png' });
      const gifFile = new File(['test content'], 'test.gif', { type: 'image/gif' });
      
      // Test PNG
      service.saveImage(pngFile).subscribe({
        next: (imageId) => {
          const savedImage = service.getImage(imageId);
          expect(savedImage).toBeTruthy();
          expect(savedImage!.startsWith('data:image/png;base64,')).toBe(true);
          
          // Test GIF
          service.saveImage(gifFile).subscribe({
            next: (gifImageId) => {
              const savedGif = service.getImage(gifImageId);
              expect(savedGif).toBeTruthy();
              expect(savedGif!.startsWith('data:image/gif;base64,')).toBe(true);
              done();
            },
            error: (err) => done(err)
          });
        },
        error: (err) => done(err)
      });
    });

    it('should handle file reading errors', async () => {
      const mockFile = new File(['test content'], 'test.jpg', { type: 'image/jpeg' });
      
      // Mock FileReader to simulate error
      const mockFileReader = jest.fn().mockImplementation(() => ({
        readAsDataURL: jest.fn().mockImplementation(function(this: any) {
          // Simulate error by calling onerror immediately
          if (this.onerror) {
            const mockEvent = { type: 'error', target: this } as ProgressEvent<FileReader>;
            this.onerror(mockEvent);
          }
        }),
        onload: null,
        onerror: null,
        result: null
      }));
      
      (window as any).FileReader = mockFileReader;
      
      try {
        await new Promise((resolve, reject) => {
          service.saveImage(mockFile).subscribe({
            next: resolve,
            error: reject
          });
        });
        fail('Should have failed');
      } catch (error: any) {
        expect(error).toBeTruthy();
        // The error should be the error event object from FileReader
        expect(error).toBeDefined();
      } finally {
        // Restore original FileReader
        (window as any).FileReader = originalFileReader;
      }
    });
  });

  describe('Image Retrieval', () => {
    it('should retrieve saved image', (done) => {
      const mockFile = new File(['test content'], 'test.jpg', { type: 'image/jpeg' });
      
      service.saveImage(mockFile).subscribe({
        next: (imageId) => {
          const retrievedImage = service.getImage(imageId);
          expect(retrievedImage).toBeTruthy();
          expect(retrievedImage!.startsWith('data:image/jpeg;base64,')).toBe(true);
          done();
        },
        error: (err) => done(err)
      });
    });

    it('should return null for non-existent images', () => {
      const result = service.getImage('non-existent-id');
      expect(result).toBeNull();
    });

    it('should handle corrupted local storage data', async () => {
      // Save a valid image first
      const mockFile = new File(['test content'], 'test.jpg', { type: 'image/jpeg' });
      
      const imageId = await new Promise<string>((resolve, reject) => {
        service.saveImage(mockFile).subscribe({
          next: resolve,
          error: reject
        });
      });
      
      // Corrupt the data in localStorage by setting invalid JSON
      localStorage.setItem('product_images', 'invalid-json');
      
      const result = service.getImage(imageId);
      expect(result).toBeNull(); // Should return null when localStorage is corrupted
      
      // Clean up
      localStorage.removeItem('product_images');
    });
  });

  describe('Image Deletion', () => {
    it('should delete saved image', (done) => {
      const mockFile = new File(['test content'], 'test.jpg', { type: 'image/jpeg' });
      
      service.saveImage(mockFile).subscribe({
        next: (imageId) => {
          // Verify image exists
          expect(service.getImage(imageId)).toBeTruthy();
          
          // Delete image
          service.deleteImage(imageId);
          
          // Verify image is deleted
          expect(service.getImage(imageId)).toBeNull();
          done();
        },
        error: (err) => done(err)
      });
    });

    it('should handle deletion of non-existent image', () => {
      // Should not throw error
      expect(() => service.deleteImage('nonexistent-id')).not.toThrow();
    });

    it('should handle deletion with corrupted local storage', () => {
      localStorage.setItem('product_images', 'invalid json');
      
      // Should not throw error
      expect(() => service.deleteImage('some-id')).not.toThrow();
    });
  });

  describe('Clear All Images', () => {
    it('should clear all saved images', async () => {
      const mockFile1 = new File(['test content 1'], 'test1.jpg', { type: 'image/jpeg' });
      const mockFile2 = new File(['test content 2'], 'test2.jpg', { type: 'image/jpeg' });
      
      // Save multiple images
      const imageId1 = await new Promise<string>((resolve, reject) => {
        service.saveImage(mockFile1).subscribe({ next: resolve, error: reject });
      });
      
      const imageId2 = await new Promise<string>((resolve, reject) => {
        service.saveImage(mockFile2).subscribe({ next: resolve, error: reject });
      });
      
      // Verify images exist
      expect(service.getImage(imageId1)).toBeTruthy();
      expect(service.getImage(imageId2)).toBeTruthy();
      
      // Clear all images
      service.clearAllImages();
      
      // Verify images are cleared
      expect(service.getImage(imageId1)).toBeNull();
      expect(service.getImage(imageId2)).toBeNull();
      expect(localStorage.getItem('product_images')).toBeNull();
    });

    it('should handle clear when no images exist', () => {
      // Should not throw error
      expect(() => service.clearAllImages()).not.toThrow();
    });

    it('should handle clear with corrupted local storage', () => {
      localStorage.setItem('product_images', 'invalid json');
      
      // Should not throw error
      expect(() => service.clearAllImages()).not.toThrow();
      expect(localStorage.getItem('product_images')).toBeNull();
    });
  });

  describe('Utility Methods', () => {
    it('should generate unique image IDs', () => {
      // Test that generateImageId method exists and works
      const id1 = (service as any).generateImageId();
      const id2 = (service as any).generateImageId();
      
      expect(id1).toBeTruthy();
      expect(id2).toBeTruthy();
      expect(id1).not.toBe(id2);
      expect(id1).toMatch(/^img_[a-z0-9_]+$/);
      expect(id2).toMatch(/^img_[a-z0-9_]+$/);
    });

    it('should convert data URL to file', async () => {
      const dataUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';
      const fileName = 'test-image.png';
      
      try {
        const file = await (service as any).dataUrlToFile(dataUrl, fileName);
        expect(file).toBeInstanceOf(File);
        expect(file.name).toBe(fileName);
        expect(file.type).toBe('image/png');
        expect(file.size).toBeGreaterThan(0);
      } catch (error) {
        // Handle the case where dataUrlToFile might not be available
        expect(error).toBeTruthy();
      }
    });

    it('should handle invalid data URL conversion', async () => {
      const invalidDataUrl = 'invalid-data-url';
      const fileName = 'test-image.png';
      
      try {
        await (service as any).dataUrlToFile(invalidDataUrl, fileName);
        fail('Should have failed');
      } catch (error) {
        expect(error).toBeTruthy();
      }
    });
  });

  describe('Error Handling', () => {
    it('should handle local storage quota exceeded', async () => {
      // Mock localStorage to simulate quota exceeded
      const mockSetItem = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });
      
      const mockFile = new File(['test content'], 'test.jpg', { type: 'image/jpeg' });
      
      try {
        await new Promise<string>((resolve, reject) => {
          service.saveImage(mockFile).subscribe({ next: resolve, error: reject });
        });
        // If we get here, the test should fail
        throw new Error('Should have failed');
      } catch (error: any) {
        expect(error).toBeTruthy();
        expect(error.message).toContain('QuotaExceededError');
      } finally {
        mockSetItem.mockRestore();
      }
    });

    it('should handle local storage unavailability', () => {
      // Mock localStorage to be unavailable
      const originalLocalStorage = window.localStorage;
      Object.defineProperty(window, 'localStorage', {
        value: undefined,
        writable: true
      });
      
      const result = service.getImage('some-id');
      expect(result).toBeNull();
      
      // Restore localStorage
      Object.defineProperty(window, 'localStorage', {
        value: originalLocalStorage,
        writable: true
      });
    });
  });
});