// src/app/features/admin/admin-orders/admin-orders.component.ts

import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrderService } from '../../core/services/order.service';
import { IOrder, IOrderItem } from '../../core/models/order';
import { IProduct } from '../../core/models/products';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './order.html',
  styleUrls: ['./order.css']
})
export class Order implements OnInit {
  private orderService = inject(OrderService);

  // Signals
  orders = computed(() => this.orderService.allOrdersSignal());
  loading = computed(() => this.orderService.loadingSignal());
  error = computed(() => this.orderService.errorSignal());
  Math = Math;
  // Local state
  selectedStatus = signal<string>('all');
  searchTerm = signal('');
  selectedOrderForUpdate = signal<IOrder | null>(null);
  showStatusModal = signal(false);
  newStatus = signal<string>('');
  cancelReason = signal('');
  updatingOrderId = signal<string | null>(null);

  // Current page
  currentPage = signal(1);
  itemsPerPage = 10;

  // Computed: Filtered orders
  filteredOrders = computed(() => {
    let result = this.orders();

    // Filter by status
    const status = this.selectedStatus();
    if (status !== 'all') {
      result = result.filter(order => order.status === status);
    }

    // Search by order ID, customer name, or phone
    const search = this.searchTerm().toLowerCase();
    if (search) {
      result = result.filter(order =>
        order._id.toLowerCase().includes(search) ||
        order.customerName.toLowerCase().includes(search) ||
        order.phoneNumber.includes(search)
      );
    }

    return result;
  });

  // Computed: Paginated orders
  paginatedOrders = computed(() => {
    const start = (this.currentPage() - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return this.filteredOrders().slice(start, end);
  });

  // Computed: Total pages
  totalPages = computed(() =>
    Math.ceil(this.filteredOrders().length / this.itemsPerPage)
  );

  // Computed: Stats
  totalOrders = computed(() => this.orders().length);
  pendingCount = computed(() => this.orders().filter(o => o.status === 'pending').length);
  preparingCount = computed(() => this.orders().filter(o => o.status === 'preparing').length);
  shippingCount = computed(() => this.orders().filter(o => o.status === 'shipping').length);
  deliveredCount = computed(() => this.orders().filter(o => o.status === 'delivered').length);

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.orderService.getAllOrders().subscribe({
      error: (err) => {
        console.error('Failed to load orders:', err);
      }
    });
  }

  // Open status update modal
  openStatusModal(order: IOrder): void {
    this.selectedOrderForUpdate.set(order);
    this.newStatus.set(order.status);
    this.cancelReason.set('');
    this.showStatusModal.set(true);
  }

  // Close modal
  closeStatusModal(): void {
    this.showStatusModal.set(false);
    this.selectedOrderForUpdate.set(null);
    this.newStatus.set('');
    this.cancelReason.set('');
  }

  // Confirm status update
  confirmStatusUpdate(): void {
    const order = this.selectedOrderForUpdate();
    if (!order) return;

    const status = this.newStatus() as any;
    if (!status) return;

    this.updatingOrderId.set(order._id);

    this.orderService.updateOrderStatus(
      order._id,
      status,
      status === 'cancelled' ? this.cancelReason() : undefined
    ).subscribe({
      next: (response) => {
        if (response.success) {
          this.closeStatusModal();
        }
        this.updatingOrderId.set(null);
      },
      error: (err) => {
        console.error('Failed to update status:', err);
        this.updatingOrderId.set(null);
      }
    });
  }

  // Filter by status
  filterByStatus(status: string): void {
    this.selectedStatus.set(status);
    this.currentPage.set(1); // Reset to first page
  }

  // Search
  onSearch(event: any): void {
    this.searchTerm.set(event.target.value);
    this.currentPage.set(1); // Reset to first page
  }

  // Pagination
  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.update(p => p + 1);
    }
  }

  prevPage(): void {
    if (this.currentPage() > 1) {
      this.currentPage.update(p => p - 1);
    }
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

  // Helper: Get user name
  getUserName(order: IOrder): string {
    if (typeof order.user === 'object' && order.user !== null) {
      return (order.user as any).username || 'Unknown';
    }
    return 'Unknown';
  }

  // Helper: Get user email
  getUserEmail(order: IOrder): string {
    if (typeof order.user === 'object' && order.user !== null) {
      return (order.user as any).email || '-';
    }
    return '-';
  }

  // Format date
  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  // Get available status options for update
  getAvailableStatuses(): string[] {
    return ['pending', 'preparing', 'shipping', 'delivered', 'cancelled'];
  }
}
