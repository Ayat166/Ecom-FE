import { Component, OnInit } from '@angular/core';
import { of, Subscription } from 'rxjs';
import { catchError, finalize, distinctUntilChanged } from 'rxjs/operators';
import { Product } from '../../../core/models/product.model';
import { ProductService } from '../../../core/services/product.service';
import { AppStateService } from '../../../core/services/app-state.service';
import { ImageManagerService } from '../../../core/services/image-manager.service';
import { ImageStorageService } from '../../../core/services/image-storage.service';

@Component({
  selector: 'app-product-list',
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.scss']
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  productAuth$ = this.state.isAuthenticated$;
  unauthorized = false;
  error: string | null = null;
  private authSub: Subscription | null = null;

  constructor(
    private product: ProductService, 
    private state: AppStateService,
    private imageManager: ImageManagerService,
    private imageStorage: ImageStorageService
  ) {}

  ngOnInit(): void {
    // Initial load
    this.loadProducts();

    this.authSub = this.state.isAuthenticated$
      .pipe(distinctUntilChanged())
      .subscribe(isAuth => {
        if (isAuth) {
          this.loadProducts();
        } else {
          this.products = [];
          this.unauthorized = false;
        }
      });
  }

  ngOnDestroy(): void {
    this.authSub?.unsubscribe();
  }

  private loadProducts() {
    this.unauthorized = false;
    this.error = null;

    this.product.list().pipe(
      catchError(err => {
        if (err?.status === 401) {
          this.unauthorized = true;
          return of([] as Product[]);
        }
        this.error = err?.message || 'Failed to load products';
        return of([] as Product[]);
      }),
      finalize(() => {
        // Automatically save product images to local storage after loading
        this.saveProductImagesToLocalStorage();
      })
    ).subscribe(products => {
      this.products = products as Product[];
    });
  }

  onImgError(event: Event) {
    const img = event.target as HTMLImageElement;
    if (img) img.src = '/assets/placeholder.svg';
  }

  /**
   * Get image URL for a product, prioritizing local storage over server path
   */
  getProductImageUrl(product: Product): string {
    return this.imageManager.getProductImageUrl(product.id, product.imagePath);
  }

  /**
   * Check if product has a local storage image
   */
  hasLocalImage(product: Product): boolean {
    return !!this.imageManager.getLocalImageId(product.id);
  }

  /**
   * Get debug information about local storage images
   */
  getDebugInfo(): any {
    try {
      const mappings = localStorage.getItem('product_image_mappings');
      const images = localStorage.getItem('product_images');
      return {
        mappings: mappings ? JSON.parse(mappings) : {},
        images: images ? Object.keys(JSON.parse(images)) : [],
        totalImages: images ? Object.keys(JSON.parse(images)).length : 0
      };
    } catch (error) {
      return { error: 'Failed to read local storage' };
    }
  }

  /**
   * Automatically save product images to local storage
   */
  private saveProductImagesToLocalStorage(): void {
    if (!this.products || this.products.length === 0) {
      return;
    }

    this.products.forEach(product => {
      if (product.imagePath && !this.hasLocalImage(product)) {
        this.fetchAndSaveProductImage(product);
      }
    });
  }

  /**
   * Fetch product image from API and save to local storage
   */
  private fetchAndSaveProductImage(product: Product): void {
    if (!product.imagePath) {
      return;
    }

    // Fetch the image from the server
    fetch(product.imagePath)
      .then(response => {
        if (!response.ok) {
          throw new Error(`Failed to fetch image: ${response.status}`);
        }
        return response.blob();
      })
      .then(blob => {
        // Convert blob to File
        const fileName = `product_${product.id}_${Date.now()}.jpg`;
        const file = new File([blob], fileName, { type: blob.type || 'image/jpeg' });
        
        // Save to local storage
        this.imageStorage.saveImage(file).subscribe({
          next: (imageId) => {
            console.log(`Product ${product.id} image saved with ID: ${imageId}`);
            // Store the mapping
            this.imageManager.storeImageMapping(product.id, imageId);
          },
          error: (error) => {
            console.error(`Failed to save image for product ${product.id}:`, error);
          }
        });
      })
      .catch(error => {
        console.error(`Error fetching image for product ${product.id}:`, error);
      });
  }

  /**
   * Test image storage functionality
   */
  testImageStorage(): void {
    // Create a simple test image (1x1 red pixel)
    const testImageData = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';
    
    // Convert to file
    fetch(testImageData)
      .then(res => res.blob())
      .then(blob => {
        const file = new File([blob], 'test-image.png', { type: 'image/png' });
        
        // Test saving to local storage
        this.imageStorage.saveImage(file).subscribe({
          next: (imageId) => {
            console.log('Test image saved with ID:', imageId);
            
            // Test retrieving the image
            const retrievedImage = this.imageStorage.getImage(imageId);
            if (retrievedImage) {
              console.log('Test image retrieved successfully:', retrievedImage.substring(0, 50) + '...');
              
              // Test image manager
              this.imageManager.storeImageMapping('test_product_123', imageId);
              const testUrl = this.imageManager.getProductImageUrl('test_product_123', testImageData);
              console.log('Image manager test URL:', testUrl.substring(0, 50) + '...');
              
              alert('Image storage test completed successfully! Check console for details.');
            } else {
              console.error('Failed to retrieve test image');
              alert('Image storage test failed: Could not retrieve image');
            }
          },
          error: (error) => {
            console.error('Failed to save test image:', error);
            alert('Image storage test failed: ' + error);
          }
        });
      })
      .catch(error => {
        console.error('Failed to create test image file:', error);
        alert('Image storage test failed: Could not create test file');
      });
  }
}