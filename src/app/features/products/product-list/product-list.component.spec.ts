import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { Subscription } from 'rxjs';
import { ProductListComponent } from './product-list.component';
import { ProductService } from '../../../core/services/product.service';
import { AppStateService } from '../../../core/services/app-state.service';
import { ImageManagerService } from '../../../core/services/image-manager.service';
import { ImageStorageService } from '../../../core/services/image-storage.service';
import { Product } from '../../../core/models/product.model';

// Mock data
const mockProducts: Product[] = [
    {
      id: '1',
      category: 'Electronics',
      productCode: 'PROD001',
      name: 'Product 1',
      price: 100,
      minimumQuantity: 1,
      discountRate: 0,
      imagePath: '/assets/product1.jpg'
    },
    {
      id: '2',
      category: 'Clothing',
      productCode: 'PROD002',
      name: 'Product 2',
      price: 200,
      minimumQuantity: 1,
      discountRate: 0,
      imagePath: '/assets/product2.jpg'
    }
  ];

describe('ProductListComponent', () => {
  let component: ProductListComponent;
  let fixture: ComponentFixture<ProductListComponent>;
  let productService: jest.Mocked<ProductService>;
  let appStateService: jest.Mocked<AppStateService>;
  let imageManagerService: jest.Mocked<ImageManagerService>;
  let imageStorageService: jest.Mocked<ImageStorageService>;

  beforeEach(() => {
    // Create mock services
    productService = {
      list: jest.fn()
    } as unknown as jest.Mocked<ProductService>;

    appStateService = {
      isAuthenticated$: of(true)
    } as unknown as jest.Mocked<AppStateService>;

    imageManagerService = {
      getProductImageUrl: jest.fn(),
      getLocalImageId: jest.fn(),
      storeImageMapping: jest.fn()
    } as unknown as jest.Mocked<ImageManagerService>;

    imageStorageService = {
      saveImage: jest.fn(),
      getImage: jest.fn(),
      deleteImage: jest.fn(),
      clearAllImages: jest.fn()
    } as unknown as jest.Mocked<ImageStorageService>;

    TestBed.configureTestingModule({
      declarations: [ProductListComponent],
      providers: [
        { provide: ProductService, useValue: productService },
        { provide: AppStateService, useValue: appStateService },
        { provide: ImageManagerService, useValue: imageManagerService },
        { provide: ImageStorageService, useValue: imageStorageService }
      ]
    });

    fixture = TestBed.createComponent(ProductListComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  describe('Component Initialization', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should load products on initialization', () => {
      productService.list.mockReturnValue(of(mockProducts));
      
      fixture.detectChanges();
      
      expect(productService.list).toHaveBeenCalled();
      expect(component.products).toEqual(mockProducts);
    });

    it('should handle unauthorized access', () => {
      const error = { status: 401 };
      productService.list.mockReturnValue(throwError(() => error));
      
      fixture.detectChanges();
      
      expect(component.unauthorized).toBe(true);
      expect(component.products).toEqual([]);
    });

    it('should handle general errors', () => {
      const error = { message: 'Network error' };
      productService.list.mockReturnValue(throwError(() => error));
      
      fixture.detectChanges();
      
      expect(component.error).toBe('Network error');
      expect(component.products).toEqual([]);
    });
  });

  describe('Authentication Handling', () => {
    it('should reload products when authentication changes to true', () => {
      productService.list.mockReturnValue(of(mockProducts));
      
      fixture.detectChanges();
      
      // Reset the mock to track new calls
      productService.list.mockClear();
      productService.list.mockReturnValue(of(mockProducts));
      
      // Simulate authentication change
      appStateService.isAuthenticated$ = of(true);
      component.ngOnInit();
      
      expect(productService.list).toHaveBeenCalled();
    });

    it('should clear products when authentication changes to false', () => {
      productService.list.mockReturnValue(of(mockProducts));
      
      fixture.detectChanges();
      
      // Simulate authentication change to false
      appStateService.isAuthenticated$ = of(false);
      component.ngOnInit();
      
      expect(component.products).toEqual([]);
      expect(component.unauthorized).toBe(false);
    });
  });

  describe('Image Handling', () => {
    it('should get product image URL from image manager', () => {
      const product = mockProducts[0];
      const expectedUrl = 'local-storage-url';
      imageManagerService.getProductImageUrl.mockReturnValue(expectedUrl);
      
      const result = component.getProductImageUrl(product);
      
      expect(imageManagerService.getProductImageUrl).toHaveBeenCalledWith(
        product.id,
        product.imagePath
      );
      expect(result).toBe(expectedUrl);
    });

    it('should check if product has local image', () => {
      const product = mockProducts[0];
      imageManagerService.getLocalImageId.mockReturnValue('local-image-id');
      
      const result = component.hasLocalImage(product);
      
      expect(imageManagerService.getLocalImageId).toHaveBeenCalledWith(product.id);
      expect(result).toBe(true);
    });

    it('should return false when product has no local image', () => {
      const product = mockProducts[0];
      imageManagerService.getLocalImageId.mockReturnValue(null);
      
      const result = component.hasLocalImage(product);
      
      expect(result).toBe(false);
    });
  });

  describe('Image Error Handling', () => {
    it('should set placeholder image on error', () => {
      const mockImg = document.createElement('img');
      const mockEvent = { target: mockImg } as unknown as Event;
      
      component.onImgError(mockEvent);
      
      expect(mockImg.src).toContain('/assets/placeholder.svg');
    });
  });

  describe('Debug Information', () => {
    it('should return debug info from local storage', () => {
      const mockMappings = { 'product1': 'image1' };
      const mockImages = { 'image1': 'data:image/png;base64,...' };
      
      localStorage.setItem('product_image_mappings', JSON.stringify(mockMappings));
      localStorage.setItem('product_images', JSON.stringify(mockImages));
      
      const result = component.getDebugInfo();
      
      expect(result.mappings).toEqual(mockMappings);
      expect(result.images).toEqual(['image1']);
      expect(result.totalImages).toBe(1);
    });

    it('should handle local storage errors gracefully', () => {
      localStorage.setItem('product_image_mappings', 'invalid json');
      
      const result = component.getDebugInfo();
      
      expect(result.error).toBe('Failed to read local storage');
    });
  });

  describe('Test Image Storage', () => {
    it('should successfully test image storage', async () => {
      const mockImageId = 'test-image-id';
      const mockImageData = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';
      
      imageStorageService.saveImage.mockReturnValue(of(mockImageId));
      imageStorageService.getImage.mockReturnValue(mockImageData);
      
      // Mock fetch and File constructor
      const mockBlob = new Blob(['test'], { type: 'image/png' });
      const mockResponse = {
        blob: () => Promise.resolve(mockBlob)
      };
      
      global.fetch = jest.fn().mockResolvedValue(mockResponse);
      global.File = jest.fn().mockImplementation((...args: any[]) => {
        const [parts, filename, options] = args;
        return {
          name: filename,
          type: options.type,
          size: parts[0].length
        };
      });
      
      const alertSpy = jest.spyOn(window, 'alert').mockImplementation();
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      
      // Mock the image manager methods
      imageManagerService.getProductImageUrl.mockReturnValue(mockImageData);
      
      try {
        // Call the method and wait for it to complete
        await component.testImageStorage();
        
        // Wait for any async operations to complete
        await new Promise(resolve => setTimeout(resolve, 100));
        
        expect(imageStorageService.saveImage).toHaveBeenCalled();
        expect(imageStorageService.getImage).toHaveBeenCalledWith(mockImageId);
        expect(imageManagerService.storeImageMapping).toHaveBeenCalledWith(
          'test_product_123',
          mockImageId
        );
        expect(alertSpy).toHaveBeenCalledWith('Image storage test completed successfully! Check console for details.');
      } catch (error) {
        console.error('Test failed with error:', error);
        throw error;
      } finally {
        alertSpy.mockRestore();
        consoleSpy.mockRestore();
      }
    });

    it('should handle image storage test failure', async () => {
      const error = new Error('Storage failed');
      imageStorageService.saveImage.mockReturnValue(throwError(() => error));
      
      // Mock fetch and File constructor
      const mockBlob = new Blob(['test'], { type: 'image/png' });
      const mockResponse = {
        blob: () => Promise.resolve(mockBlob)
      };
      
      global.fetch = jest.fn().mockResolvedValue(mockResponse);
      global.File = jest.fn().mockImplementation((...args: any[]) => {
        const [parts, filename, options] = args;
        return {
          name: filename,
          type: options.type,
          size: parts[0].length
        };
      });
      
      const alertSpy = jest.spyOn(window, 'alert').mockImplementation();
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      
      await component.testImageStorage();
      
      expect(alertSpy).toHaveBeenCalledWith('Image storage test failed: ' + error);
      
      alertSpy.mockRestore();
      consoleSpy.mockRestore();
    });
  });

  describe('Component Cleanup', () => {
    it('should unsubscribe from authentication subscription on destroy', () => {
      // Create a mock subscription
      const mockSubscription = {
        unsubscribe: jest.fn()
      } as unknown as Subscription;
      
      // Set the private property using component instance
      (component as any).authSub = mockSubscription;
      
      component.ngOnDestroy();
      
      expect(mockSubscription.unsubscribe).toHaveBeenCalled();
    });
  });
});