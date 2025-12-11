
import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { enviroment } from '../../../enviroments/enviroment';
import {
  ITestimonialResponse,
  ITestimonialCreate,
  ITestimonialStats
} from '../models/testimonel';

@Injectable({
  providedIn: 'root',
})
export class TestimonialService {
  private http = inject(HttpClient);
  private apiURL = enviroment .apiURL + '/testimonials';

  // Get all approved testimonials (Public)
  getAllTestimonials(params?: {
    page?: number;
    limit?: number;
    rating?: number;
    featured?: boolean;
    sort?: string;
  }): Observable<ITestimonialResponse> {
    let httpParams = new HttpParams();

    if (params) {
      if (params.page) httpParams = httpParams.set('page', params.page.toString());
      if (params.limit) httpParams = httpParams.set('limit', params.limit.toString());
      if (params.rating) httpParams = httpParams.set('rating', params.rating.toString());
      if (params.featured !== undefined) httpParams = httpParams.set('featured', params.featured.toString());
      if (params.sort) httpParams = httpParams.set('sort', params.sort);
    }

    return this.http.get<ITestimonialResponse>(this.apiURL, { params: httpParams });
  }

  // Get single testimonial by ID (Public)
  getTestimonialById(id: string): Observable<ITestimonialResponse> {
    return this.http.get<ITestimonialResponse>(`${this.apiURL}/${id}`);
  }

  // Create new testimonial (Protected)
  createTestimonial(data: ITestimonialCreate): Observable<ITestimonialResponse> {
    return this.http.post<ITestimonialResponse>(this.apiURL, data);
  }

  // Get my testimonials (Protected)
  getMyTestimonials(): Observable<ITestimonialResponse> {
    return this.http.get<ITestimonialResponse>(`${this.apiURL}/user/my-testimonials`);
  }

  // Update testimonial (Protected)
  updateTestimonial(id: string, data: Partial<ITestimonialCreate>): Observable<ITestimonialResponse> {
    return this.http.put<ITestimonialResponse>(`${this.apiURL}/${id}`, data);
  }

  // Delete testimonial (Protected)
  deleteTestimonial(id: string): Observable<ITestimonialResponse> {
    return this.http.delete<ITestimonialResponse>(`${this.apiURL}/${id}`);
  }

  // Approve testimonial (Admin only)
  approveTestimonial(id: string): Observable<ITestimonialResponse> {
    return this.http.patch<ITestimonialResponse>(`${this.apiURL}/${id}/approve`, {});
  }

  // Toggle featured status (Admin only)
  toggleFeatured(id: string): Observable<ITestimonialResponse> {
    return this.http.patch<ITestimonialResponse>(`${this.apiURL}/${id}/feature`, {});
  }

  // Get testimonials statistics (Admin only)
  getStats(): Observable<ITestimonialStats> {
    return this.http.get<ITestimonialStats>(`${this.apiURL}/admin/stats`);
  }
}
