// src/app/core/services/products.service.ts
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {  IProductsResponse, IProductResponse } from '../../core/models/products';
import { enviroment } from '../../../enviroments/enviroment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ProductsService {
  private http = inject(HttpClient);
  private apiURL = enviroment.apiURL + '/products';

  getAllProducts(): Observable<IProductsResponse> {
    return this.http.get<IProductsResponse>(this.apiURL);
  }

  getProductBySlug(slug: string): Observable<IProductResponse> {
    return this.http.get<IProductResponse>(`${this.apiURL}/${slug}`);
  }

  addProduct(formData: FormData): Observable<IProductResponse> {
    return this.http.post<IProductResponse>(this.apiURL, formData);
  }

  updateProduct(id: string, formData: FormData): Observable<IProductResponse> {
    return this.http.patch<IProductResponse>(`${this.apiURL}/${id}`, formData);
  }

  deleteProduct(id: string): Observable<IProductResponse> {
    return this.http.delete<IProductResponse>(`${this.apiURL}/${id}`);
  }
}
