export interface Product {
  id: string;
  category: string;
  productCode: string;
  name: string;
  imagePath?: string;
  price: number;
  minimumQuantity: number;
  discountRate: number;
}
