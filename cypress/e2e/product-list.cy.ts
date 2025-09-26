describe('Products page', () => {
  it('loads products route', () => {
    cy.visit('http://localhost:4200/products');
    cy.contains('Products');
  });
});
