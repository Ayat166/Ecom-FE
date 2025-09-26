/// <reference types="cypress" />

describe('Product List Integration Tests', () => {
  beforeEach(() => {
    // Mock API responses
    cy.intercept('GET', '/api/products', {
      statusCode: 200,
      body: [
        {
          id: '1',
          name: 'Integration Test Product 1',
          description: 'This is a test product for integration testing',
          price: 99.99,
          imagePath: '/assets/integration-test-product1.jpg'
        },
        {
          id: '2',
          name: 'Integration Test Product 2',
          description: 'Another test product for integration testing',
          price: 149.99,
          imagePath: '/assets/integration-test-product2.jpg'
        }
      ]
    }).as('getProducts');

    // Mock authentication
    cy.window().then((win) => {
      win.localStorage.setItem('auth_token', 'test-token');
    });
  });

  afterEach(() => {
    cy.window().then((win) => {
      win.localStorage.clear();
    });
  });

  it('should load and display products from API', () => {
    cy.visit('/products');
    
    cy.wait('@getProducts');
    
    cy.get('.grid').should('exist');
    cy.get('.card').should('have.length', 2);
    
    cy.get('.card').first().within(() => {
      cy.get('h3').should('contain.text', 'Integration Test Product 1');
      cy.get('.meta').should('contain.text', '$99.99');
    });
  });

  it('should handle API errors gracefully', () => {
    cy.intercept('GET', '/api/products', {
      statusCode: 500,
      body: { error: 'Internal Server Error' }
    }).as('getProductsError');
    
    cy.visit('/products');
    
    cy.wait('@getProductsError');
    
    cy.get('.error').should('exist');
    cy.get('.error').should('contain.text', 'Internal Server Error');
  });

  it('should handle unauthorized access', () => {
    cy.intercept('GET', '/api/products', {
      statusCode: 401,
      body: { error: 'Unauthorized' }
    }).as('getProductsUnauthorized');
    
    cy.visit('/products');
    
    cy.wait('@getProductsUnauthorized');
    
    cy.get('.unauth').should('exist');
    cy.get('.card').should('not.exist');
  });

  it('should handle network timeout', () => {
    cy.intercept('GET', '/api/products', {
      statusCode: 200,
      body: [],
      delay: 5000 // 5 second delay
    }).as('getProductsTimeout');
    
    cy.visit('/products');
    
    // Should show loading state
    cy.get('ng-template').should('exist');
    
    cy.wait('@getProductsTimeout');
    
    cy.get('ng-template').should('not.exist');
  });

  it('should test local storage image functionality', () => {
    // Set up local storage with test images
    cy.window().then((win) => {
      win.localStorage.setItem('product_image_mappings', JSON.stringify({
        '1': 'local-image-1',
        '2': 'local-image-2'
      }));
      
      win.localStorage.setItem('product_images', JSON.stringify({
        'local-image-1': 'data:image/png;base64,test1',
        'local-image-2': 'data:image/png;base64,test2'
      }));
    });
    
    cy.visit('/products');
    
    cy.wait('@getProducts');
    
    // Check for local storage indicators
    cy.get('.card').first().within(() => {
      cy.get('.image-indicator').should('exist');
      cy.get('.image-indicator').should('contain.text', '📱 Local Storage');
    });
  });

  it('should test image fallback mechanism', () => {
    // Mock broken image
    cy.intercept('/assets/integration-test-product1.jpg', {
      statusCode: 404
    }).as('brokenImage');
    
    cy.visit('/products');
    
    cy.wait('@getProducts');
    
    // The component should handle the broken image and show placeholder
    cy.get('.card').first().within(() => {
      cy.get('img').should('exist');
      // Image error handling should be triggered
    });
  });

  it('should test responsive design', () => {
    cy.visit('/products');
    
    cy.wait('@getProducts');
    
    // Test mobile view
    cy.viewport(375, 667);
    cy.get('.grid').should('have.css', 'grid-template-columns', '1fr');
    
    // Test tablet view
    cy.viewport(768, 1024);
    cy.get('.grid').should('have.css', 'grid-template-columns', 'repeat(2, 1fr)');
    
    // Test desktop view
    cy.viewport(1920, 1080);
    cy.get('.grid').should('have.css', 'grid-template-columns', 'repeat(4, 1fr)');
  });

  it('should test user interactions', () => {
    cy.visit('/products');
    
    cy.wait('@getProducts');
    
    // Test basic interactions - cards should be visible and clickable
    cy.get('.card').first().should('be.visible');
    cy.get('.card').first().click();
  });

  it('should test accessibility', () => {
    cy.visit('/products');
    
    cy.wait('@getProducts');
    
    // Check for alt text on images
    cy.get('.card img').each(($img) => {
      cy.wrap($img).should('have.attr', 'alt');
    });
    
    // Check for proper heading structure
    cy.get('.card h3').each(($heading) => {
      cy.wrap($heading).should('have.prop', 'tagName').and('eq', 'H3');
    });
    
    // Test keyboard navigation
    cy.get('.card').first().focus();
    cy.focused().should('have.class', 'card');
  });

  it('should test performance with large dataset', () => {
    // Generate large dataset
    const largeDataset = Array.from({ length: 100 }, (_, i) => ({
      id: `${i + 1}`,
      name: `Product ${i + 1}`,
      description: `Description for product ${i + 1}`,
      price: Math.random() * 1000,
      imagePath: `/assets/product${i + 1}.jpg`
    }));
    
    cy.intercept('GET', '/api/products', {
      statusCode: 200,
      body: largeDataset
    }).as('getLargeDataset');
    
    cy.visit('/products');
    
    cy.wait('@getLargeDataset');
    
    // Should render all products without performance issues
    cy.get('.card').should('have.length', 100);
    
    // Check scroll performance
    cy.scrollTo('bottom', { duration: 1000 });
    cy.get('.card').last().should('be.visible');
  });

  it('should test cross-browser compatibility', () => {
    // Test different user agents
    cy.visit('/products', {
      headers: {
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    
    cy.wait('@getProducts');
    
    // Should work across different browsers
    cy.get('.grid').should('exist');
    cy.get('.card').should('have.length', 2);
  });
});