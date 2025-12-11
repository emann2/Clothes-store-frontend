

import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { IOrder, IOrderResponse, ICreateOrderRequest } from '../models/order';
import { enviroment } from '../../../enviroments/enviroment';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private http = inject(HttpClient);
  private apiURL = enviroment.apiURL + '/orders';

  // Signals
  myOrdersSignal = signal<IOrder[]>([]);
  allOrdersSignal = signal<IOrder[]>([]);
  loadingSignal = signal(false);
  errorSignal = signal<string | null>(null);

  // Computed
  myOrdersCount = computed(() => this.myOrdersSignal().length);
  pendingOrdersCount = computed(() =>
    this.allOrdersSignal().filter(o => o.status === 'pending').length
  );

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }


  createOrderFromCart(orderData: ICreateOrderRequest): Observable<IOrderResponse> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    return this.http.post<IOrderResponse>(
      this.apiURL,
      orderData,
      { headers: this.getAuthHeaders() }
    ).pipe(
      tap(response => {
        if (response.success) {
          console.log('Order created:', response.order);
        }
        this.loadingSignal.set(false);
      }),
      catchError(error => {
        const errorMsg = error.error?.message || 'Failed to create order';
        this.errorSignal.set(errorMsg);
        this.loadingSignal.set(false);
        return throwError(() => error);
      })
    );
  }

  getMyOrders(): Observable<IOrderResponse> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    return this.http.get<IOrderResponse>(
      `${this.apiURL}/my-orders`,
      { headers: this.getAuthHeaders() }
    ).pipe(
      tap(response => {
        if (response.success && response.orders) {
          this.myOrdersSignal.set(response.orders);
        }
        this.loadingSignal.set(false);
      }),
      catchError(error => {
        const errorMsg = error.error?.message || 'Failed to load orders';
        this.errorSignal.set(errorMsg);
        this.loadingSignal.set(false);
        return throwError(() => error);
      })
    );
  }

  cancelMyOrder(orderId: string, cancelReason?: string): Observable<IOrderResponse> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    return this.http.patch<IOrderResponse>(
      `${this.apiURL}/cancel/${orderId}`,
      { cancelReason },
      { headers: this.getAuthHeaders() }
    ).pipe(
      tap(response => {
        if (response.success) {

          const orders = this.myOrdersSignal();
          const index = orders.findIndex(o => o._id === orderId);
          if (index > -1 && response.order) {
            orders[index] = response.order;
            this.myOrdersSignal.set([...orders]);
          }
        }
        this.loadingSignal.set(false);
      }),
      catchError(error => {
        const errorMsg = error.error?.message || 'Failed to cancel order';
        this.errorSignal.set(errorMsg);
        this.loadingSignal.set(false);
        return throwError(() => error);
      })
    );
  }


  getAllOrders(): Observable<IOrderResponse> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    return this.http.get<IOrderResponse>(
      this.apiURL,
      { headers: this.getAuthHeaders() }
    ).pipe(
      tap(response => {
        if (response.success && response.orders) {
          this.allOrdersSignal.set(response.orders);
        }
        this.loadingSignal.set(false);
      }),
      catchError(error => {
        const errorMsg = error.error?.message || 'Failed to load all orders';
        this.errorSignal.set(errorMsg);
        this.loadingSignal.set(false);
        return throwError(() => error);
      })
    );
  }


  updateOrderStatus(
    orderId: string,
    status: 'pending' | 'preparing' | 'shipping' | 'delivered' | 'cancelled',
    cancelReason?: string
  ): Observable<IOrderResponse> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    return this.http.patch<IOrderResponse>(
      `${this.apiURL}/${orderId}/status`,
      { status, cancelReason },
      { headers: this.getAuthHeaders() }
    ).pipe(
      tap(response => {
        if (response.success) {

          const orders = this.allOrdersSignal();
          const index = orders.findIndex(o => o._id === orderId);
          if (index > -1 && response.order) {
            orders[index] = response.order;
            this.allOrdersSignal.set([...orders]);
          }
        }
        this.loadingSignal.set(false);
      }),
      catchError(error => {
        const errorMsg = error.error?.message || 'Failed to update status';
        this.errorSignal.set(errorMsg);
        this.loadingSignal.set(false);
        return throwError(() => error);
      })
    );
  }


  canUserCancel(order: IOrder): boolean {
    return ['pending', 'preparing'].includes(order.status);
  }


  getStatusClass(status: string): string {
    const classes: Record<string, string> = {
      'pending': 'status-pending',
      'preparing': 'status-preparing',
      'shipping': 'status-shipping',
      'delivered': 'status-delivered',
      'cancelled': 'status-cancelled'
    };
    return classes[status] || '';
  }


  getStatusText(status: string): string {
    const texts: Record<string, string> = {
      'pending': 'قيد الانتظار',
      'preparing': 'قيد التحضير',
      'shipping': 'قيد الشحن',
      'delivered': 'تم التوصيل',
      'cancelled': 'ملغي'
    };
    return texts[status] || status;
  }


  clearError(): void {
    this.errorSignal.set(null);
  }


  resetOrders(): void {
    this.myOrdersSignal.set([]);
    this.allOrdersSignal.set([]);
    this.errorSignal.set(null);
  }
}
