import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Product } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private base = 'http://localhost:5163/api/Products';

  constructor(private http: HttpClient) {}

  list(): Observable<Product[]> {
    return this.http.get<Product[]>(this.base);
  }

  get(id: string) {
    return this.http.get<Product>(`${this.base}/${id}`);
  }

  create(form: FormData) {
    return this.http.post<Product>(this.base, form);
  }
}
