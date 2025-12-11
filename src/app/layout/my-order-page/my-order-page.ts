// src/app/features/orders/my-orders/my-orders.component.ts

import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { OrderService } from '../../core/services/order.service';
import { IOrder, IOrderItem } from '../../core/models/order';
import { IProduct } from '../../core/models/products';

@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './my-order-page.html',
  styleUrls: ['./my-order-page.css']
})
export class MyOrders implements OnInit {
  private orderService = inject(OrderService);
  private router = inject(Router);

  // Signals
  orders = computed(() => this.orderService.myOrdersSignal());
  loading = computed(() => this.orderService.loadingSignal());
  error = computed(() => this.orderService.errorSignal());

  // Local signals for UI state
  cancelingOrderId = signal<string | null>(null);
  showCancelModal = signal(false);
  selectedOrder = signal<IOrder | null>(null);
  cancelReason = signal('');

  // Filter
  selectedStatus = signal<string>('all');

  // Computed: Filtered orders
  filteredOrders = computed(() => {
    const status = this.selectedStatus();
    if (status === 'all') return this.orders();
    return this.orders().filter(order => order.status === status);
  });

  // Computed: Stats
  totalOrders = computed(() => this.orders().length);
  pendingCount = computed(() => this.orders().filter(o => o.status === 'pending').length);
  deliveredCount = computed(() => this.orders().filter(o => o.status === 'delivered').length);

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.orderService.getMyOrders().subscribe({
      error: (err) => {
        console.error('Failed to load orders:', err);
      }
    });
  }

  // Open cancel modal
  openCancelModal(order: IOrder): void {
    this.selectedOrder.set(order);
    this.showCancelModal.set(true);
  }

  // Close cancel modal
  closeCancelModal(): void {
    this.showCancelModal.set(false);
    this.selectedOrder.set(null);
    this.cancelReason.set('');
  }

  // Confirm cancel
  confirmCancel(): void {
    const order = this.selectedOrder();
    if (!order) return;

    this.cancelingOrderId.set(order._id);

    this.orderService.cancelMyOrder(order._id, this.cancelReason() || undefined).subscribe({
      next: (response) => {
        if (response.success) {
          // Success - order updated in signal automatically
          this.closeCancelModal();
        }
        this.cancelingOrderId.set(null);
      },
      error: (err) => {
        console.error('Failed to cancel order:', err);
        this.cancelingOrderId.set(null);
      }
    });
  }

  // Filter by status
  filterByStatus(status: string): void {
    this.selectedStatus.set(status);
  }

  // Helper: Check if user can cancel
  canCancel(order: IOrder): boolean {
    return this.orderService.canUserCancel(order);
  }

  // Helper: Get status class
  getStatusClass(status: string): string {
    return this.orderService.getStatusClass(status);
  }

  // Helper: Get status text
  getStatusText(status: string): string {
    return this.orderService.getStatusText(status);
  }

  // Helper: Check if product is populated
  isProductPopulated(item: IOrderItem): item is IOrderItem & { product: IProduct } {
    return typeof item.product === 'object' && item.product !== null;
  }

  // Helper: Get product name
  getProductName(item: IOrderItem): string {
    return this.isProductPopulated(item) ? item.product.name : 'Unknown Product';
  }

  // Helper: Get product image
  getProductImage(item: IOrderItem): string {
    if (this.isProductPopulated(item) && item.product.imgURL && item.product.imgURL.length > 0) {
      return `http://localhost:3000/uploads/${item.product.imgURL[0]}`;
    }
    return 'assets/images/placeholder.png';
  }

  // Format date
  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  // Navigate back
  goBack(): void {
    this.router.navigate(['/']);
  }
}
