import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';
import { ImageStorageService } from '../../../core/services/image-storage.service';
import { ImageManagerService } from '../../../core/services/image-manager.service';

@Component({
  selector: 'app-product-create',
  templateUrl: './product-create.component.html',
  styleUrls: ['./product-create.component.scss']
})
export class ProductCreateComponent {
  form: FormGroup;
  file?: File;
  imageId?: string;
  loading = false;
  error: string | null = null;

  constructor(
    private fb: FormBuilder,
    private product: ProductService,
    private router: Router,
    private imageStorage: ImageStorageService,
    private imageManager: ImageManagerService
  ) {
    this.form = this.fb.group({
      productCode: ['', Validators.required],
      name: ['', Validators.required],
      category: ['', Validators.required],
      price: ['', [Validators.required, Validators.min(0)]],
      minimumQuantity: ['', [Validators.required, Validators.min(1)]],
      discountRate: ['', [Validators.required, Validators.min(0), Validators.max(100)]],
      imagePath: ['']
    });
  }

  onFile(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      this.file = file;
      
      // Save image to local storage using ImageManagerService
      this.imageManager.storeImageMapping('temp_' + Date.now(), 'temp_' + Date.now());
      // Note: We'll store the actual mapping after product creation
      console.log('Image file selected:', file.name);
    }
  }

  submit() {
    if (this.form.invalid || !this.file) return;
    this.loading = true;
    this.error = null;

    const productData = this.form.value;

    const formData = new FormData();
    Object.entries(productData).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        formData.append(key, value as string | Blob);
      }
    });
    if (this.file) formData.append('ImageFile', this.file);

    this.product.create(formData).subscribe({
      next: (created) => {
        // Save the image to local storage and store the mapping
        if (this.file && created.id) {
          this.imageStorage.saveImage(this.file).subscribe({
            next: (imageId) => {
              this.imageManager.storeImageMapping(created.id, imageId);
              console.log('Image saved to local storage with ID:', imageId, 'for product:', created.id);
            },
            error: (error) => {
              console.error('Failed to save image to local storage:', error);
            }
          });
        }
        this.router.navigate(['/products', created.id]);
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message || (typeof err?.error === 'string' ? err.error : err?.message) || 'Create failed';
      }
    });
  }

}
