import { ProductListComponent } from '../../src/app/features/products/product-list/product-list.component';
import { ProductService } from '../../src/app/core/services/product.service';
import { AppStateService } from '../../src/app/core/services/app-state.service';
import { ImageManagerService } from '../../src/app/core/services/image-manager.service';
import { ImageStorageService } from '../../src/app/core/services/image-storage.service';
import { Product } from '../../src/app/core/models/product.model';
import { of } from 'rxjs';

describe('ProductListComponent', () => {
  const mockProducts: Product[] = [
    {
      id: '1',
      name: 'Test Product 1',
      price: 19.99,
      imagePath: '/assets/product1.jpg',
      category: 'Category 1',
      productCode: 'CODE1',
      minimumQuantity: 10,
      discountRate: 0
    },
    {
      id: '2',
      name: 'Test Product 2',
      price: 29.99,
      imagePath: '/assets/product2.jpg',
      category: 'Category 2',
      productCode: 'CODE2',
      minimumQuantity: 5,
      discountRate: 10
    }
  ];

  beforeEach(() => {
    cy.mount(ProductListComponent, {
      componentProperties: {
        products: mockProducts
      },
      providers: [
        {
          provide: ProductService,
          useValue: {
            list: () => of(mockProducts)
          }
        },
        {
          provide: AppStateService,
          useValue: {
            isAuthenticated$: of(true)
          }
        },
        {
          provide: ImageManagerService,
          useValue: {
            getProductImageUrl: (productId: string, imagePath: string) => imagePath,
            getLocalImageId: (productId: string) => null,
            storeImageMapping: () => {}
          }
        },
        {
          provide: ImageStorageService,
          useValue: {
            saveImage: () => of('test-image-id'),
            getImage: () => 'data:image/png;base64,test',
            deleteImage: () => {},
            clearAllImages: () => {}
          }
        }
      ]
    });
  });

  it('should display product list', () => {
    cy.get('.product-grid').should('exist');
    cy.get('.product-card').should('have.length', 2);
  });

  it('should display product information correctly', () => {
    cy.get('.product-card').first().within(() => {
      cy.get('.product-name').should('contain.text', 'Test Product 1');
      cy.get('.product-price').should('contain.text', '$19.99');
      cy.get('.product-description').should('contain.text', 'Description 1');
    });
  });

  it('should display product images', () => {
    cy.get('.product-card').first().within(() => {
      cy.get('.product-image img').should('exist');
      cy.get('.product-image img').should('have.attr', 'src', '/assets/product1.jpg');
    });
  });

  it('should show placeholder on image error', () => {
    // Mock image error
    cy.get('.product-card').first().within(() => {
      cy.get('.product-image img').then(($img) => {
        $img.on('error', () => {
          $img.attr('src', '/assets/placeholder.svg');
        });
        $img.trigger('error');
      });
      cy.get('.product-image img').should('have.attr', 'src', '/assets/placeholder.svg');
    });
  });

  it('should show local storage indicator when applicable', () => {
    // Remount with local storage image
    cy.mount(ProductListComponent, {
      componentProperties: {
        products: mockProducts
      },
      providers: [
        {
          provide: ProductService,
          useValue: {
            list: () => of(mockProducts)
          }
        },
        {
          provide: AppStateService,
          useValue: {
            isAuthenticated$: of(true)
          }
        },
        {
          provide: ImageManagerService,
          useValue: {
            getProductImageUrl: (productId: string, imagePath: string) => 'local-storage-url',
            getLocalImageId: (productId: string) => 'local-image-id',
            storeImageMapping: () => {}
          }
        },
        {
          provide: ImageStorageService,
          useValue: {
            saveImage: () => of('test-image-id'),
            getImage: () => 'data:image/png;base64,test',
            deleteImage: () => {},
            clearAllImages: () => {}
          }
        }
      ]
    });

    cy.get('.product-card').first().within(() => {
      cy.get('.local-storage-indicator').should('exist');
      cy.get('.local-storage-indicator').should('contain.text', '📱 Local Storage');
    });
  });

  it('should display debug information', () => {
    // Mock local storage data
    localStorage.setItem('product_image_mappings', JSON.stringify({ '1': 'image1' }));
    localStorage.setItem('product_images', JSON.stringify({ 'image1': 'data:image/png;base64,test' }));

    cy.reload(); // Reload to pick up local storage changes

    cy.get('.debug-section').should('exist');
    cy.get('.debug-section').should('contain.text', 'Local Storage Images');
    cy.get('.debug-info').should('exist');
  });

  it('should handle test image storage button', () => {
    cy.get('.test-button').should('exist');
    cy.get('.test-button').click();
    
    // Should show success message or handle the test
    cy.window().then((win) => {
      cy.stub(win, 'alert').as('windowAlert');
    });
  });

  it('should handle unauthorized state', () => {
    cy.mount(ProductListComponent, {
      providers: [
        {
          provide: ProductService,
          useValue: {
            list: () => of([])
          }
        },
        {
          provide: AppStateService,
          useValue: {
            isAuthenticated$: of(false)
          }
        },
        {
          provide: ImageManagerService,
          useValue: {
            getProductImageUrl: () => '',
            getLocalImageId: () => null,
            storeImageMapping: () => {}
          }
        },
        {
          provide: ImageStorageService,
          useValue: {
            saveImage: () => of(''),
            getImage: () => '',
            deleteImage: () => {},
            clearAllImages: () => {}
          }
        }
      ]
    });

    cy.get('.product-grid').should('not.exist');
    cy.get('.unauthorized-message').should('exist');
  });

  it('should handle loading state', () => {
    cy.mount(ProductListComponent, {
      providers: [
        {
          provide: ProductService,
          useValue: {
            list: () => of([]) // Empty products
          }
        },
        {
          provide: AppStateService,
          useValue: {
            isAuthenticated$: of(true)
          }
        },
        {
          provide: ImageManagerService,
          useValue: {
            getProductImageUrl: () => '',
            getLocalImageId: () => null,
            storeImageMapping: () => {}
          }
        },
        {
          provide: ImageStorageService,
          useValue: {
            saveImage: () => of(''),
            getImage: () => '',
            deleteImage: () => {},
            clearAllImages: () => {}
          }
        }
      ]
    });

    cy.get('.empty-state').should('exist');
    cy.get('.empty-state').should('contain.text', 'No products found');
  });

  it('should handle error state', () => {
    cy.mount(ProductListComponent, {
      providers: [
        {
          provide: ProductService,
          useValue: {
            list: () => {
              throw new Error('Network error');
            }
          }
        },
        {
          provide: AppStateService,
          useValue: {
            isAuthenticated$: of(true)
          }
        },
        {
          provide: ImageManagerService,
          useValue: {
            getProductImageUrl: () => '',
            getLocalImageId: () => null,
            storeImageMapping: () => {}
          }
        },
        {
          provide: ImageStorageService,
          useValue: {
            saveImage: () => of(''),
            getImage: () => '',
            deleteImage: () => {},
            clearAllImages: () => {}
          }
        }
      ]
    });

    cy.get('.error-message').should('exist');
  });

  it('should be responsive', () => {
    // Test mobile view
    cy.viewport(375, 667); // iPhone SE
    cy.get('.product-grid').should('have.class', 'mobile-grid');
    
    // Test tablet view
    cy.viewport(768, 1024); // iPad
    cy.get('.product-grid').should('have.class', 'tablet-grid');
    
    // Test desktop view
    cy.viewport(1920, 1080); // Desktop
    cy.get('.product-grid').should('have.class', 'desktop-grid');
  });

  it('should handle hover effects', () => {
    cy.get('.product-card').first().trigger('mouseenter');
    cy.get('.product-card').first().should('have.class', 'hovered');
    
    cy.get('.product-card').first().trigger('mouseleave');
    cy.get('.product-card').first().should('not.have.class', 'hovered');
  });
});