
import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, tap, catchError, of } from 'rxjs';
import { ICart, ICartResponse, ICartItem, IGuestCartItem } from '../models/cart';
import { IProduct } from '../models/products';
import { enviroment } from '../../../enviroments/enviroment';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private http = inject(HttpClient);
  private apiURL = enviroment.apiURL + '/cart';

  // Signals
  cartSignal = signal<ICart>({ items: [], cartTotal: 0 });
  loadingSignal = signal<boolean>(false);
  errorSignal = signal<string | null>(null);

  // Computed values
  itemCount = computed(() => this.cartSignal().items.length);
  totalItems = computed(() =>
    this.cartSignal().items.reduce((sum, item) => sum + item.quantity, 0)
  );
  cartTotal = computed(() => this.cartSignal().cartTotal);

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  // GET /api/cart - Get user cart
  getMyCart(): Observable<ICartResponse> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    return this.http.get<ICartResponse>(this.apiURL, {
      headers: this.getAuthHeaders()
    }).pipe(
      tap(response => {
        if (response.success) {
          this.cartSignal.set(response.cart);
        }
        this.loadingSignal.set(false);
      }),
      catchError(error => {
        this.errorSignal.set(error.message || 'Failed to load cart');
        this.loadingSignal.set(false);
        console.error('Error fetching cart:', error);
        return of({
          success: false,
          cart: { items: [], cartTotal: 0 },
          message: error.message
        } as ICartResponse);
      })
    );
  }

  // POST /api/cart/add - Add item to cart
  addItem(productId: string, quantity: number = 1, price: number): Observable<ICartResponse> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    return this.http.post<ICartResponse>(
      `${this.apiURL}/add`,
      { productId, quantity, price },
      { headers: this.getAuthHeaders() }
    ).pipe(
      tap(response => {
        if (response.success) {
          this.cartSignal.set(response.cart);
        }
        this.loadingSignal.set(false);
      }),
      catchError(error => {
        this.errorSignal.set(error.message || 'Failed to add item');
        this.loadingSignal.set(false);
        throw error;
      })
    );
  }

  // PUT /api/cart/update - Update item quantity
  updateQuantity(productId: string, quantity: number): Observable<ICartResponse> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    return this.http.put<ICartResponse>(
      `${this.apiURL}/update`,
      { productId, quantity },
      { headers: this.getAuthHeaders() }
    ).pipe(
      tap(response => {
        if (response.success) {
          this.cartSignal.set(response.cart);
        }
        this.loadingSignal.set(false);
      }),
      catchError(error => {
        this.errorSignal.set(error.message || 'Failed to update quantity');
        this.loadingSignal.set(false);
        throw error;
      })
    );
  }

  removeItem(productId: string): Observable<ICartResponse> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    return this.http.delete<ICartResponse>(
      `${this.apiURL}/remove/${productId}`,
      { headers: this.getAuthHeaders() }
    ).pipe(
      tap(response => {
        if (response.success) {
          this.cartSignal.set(response.cart);
        }
        this.loadingSignal.set(false);
      }),
      catchError(error => {
        this.errorSignal.set(error.message || 'Failed to remove item');
        this.loadingSignal.set(false);
        throw error;
      })
    );
  }


  clearCart(): Observable<ICartResponse> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    return this.http.delete<ICartResponse>(
      `${this.apiURL}/clear`,
      { headers: this.getAuthHeaders() }
    ).pipe(
      tap(response => {
        if (response.success) {
          this.cartSignal.set({ items: [], cartTotal: 0 });
        }
        this.loadingSignal.set(false);
      }),
      catchError(error => {
        this.errorSignal.set(error.message || 'Failed to clear cart');
        this.loadingSignal.set(false);
        throw error;
      })
    );
  }


  mergeGuestCart(guestItems: IGuestCartItem[]): Observable<ICartResponse> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    return this.http.post<ICartResponse>(
      `${this.apiURL}/merge`,
      { guestItems },
      { headers: this.getAuthHeaders() }
    ).pipe(
      tap(response => {
        if (response.success) {
          this.cartSignal.set(response.cart);
          localStorage.removeItem('guestCart');
        }
        this.loadingSignal.set(false);
      }),
      catchError(error => {
        this.errorSignal.set(error.message || 'Failed to merge cart');
        this.loadingSignal.set(false);
        throw error;
      })
    );
  }


  isProductPopulated(item: ICartItem): item is ICartItem & { product: IProduct } {
    return typeof item.product === 'object' && item.product !== null;
  }


  getProductId(item: ICartItem): string {
    return this.isProductPopulated(item) ? item.product._id : item.product as string;
  }


  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }


  clearError(): void {
    this.errorSignal.set(null);
  }

  resetCart(): void {
    this.cartSignal.set({ items: [], cartTotal: 0 });
    this.errorSignal.set(null);
  }
}
