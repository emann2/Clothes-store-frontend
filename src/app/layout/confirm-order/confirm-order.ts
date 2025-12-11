// src/app/features/orders/confirm-order/confirm-order.component.ts

import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';
import { ICartItem } from '../../core/models/cart';
import { IProduct } from '../../core/models/products';

@Component({
  selector: 'app-confirm-order',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './confirm-order.html',
  styleUrls: ['./confirm-order.css']
})
export class ConfirmOrder implements OnInit {
  private cartService = inject(CartService);
  private orderService = inject(OrderService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  // Signals
  cartItems = computed(() => this.cartService.cartSignal().items);
  cartTotal = computed(() => this.cartService.cartSignal().cartTotal);
  loading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);

  // Form
  confirmForm!: FormGroup;

  ngOnInit(): void {
    // جيب الكارت
    this.cartService.getMyCart().subscribe({
      next: (response) => {
        if (!response.success || this.cartItems().length === 0) {
          this.error.set('Your cart is empty');
          setTimeout(() => this.router.navigate(['/cart']), 2000);
        }
      },
      error: (err) => {
        this.error.set('Failed to load cart');
      }
    });

    // جيب بيانات اليوزر من localStorage (أو من AuthService)
    const userData = this.getUserData();

    // Initialize form مع بيانات اليوزر
    this.confirmForm = this.fb.group({
      customerName: [userData.username || '', [Validators.required, Validators.minLength(3)]],
      phoneNumber: [userData.phoneNumber || '', [Validators.required, Validators.pattern(/^01[0-9]{9}$/)]],
      shippingAddress: [userData.address || '', [Validators.required, Validators.minLength(10)]]
    });
  }

  // Helper: جيب بيانات اليوزر من localStorage
  private getUserData(): any {
    const token = localStorage.getItem('token');
    if (!token) return {};

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return {
        username: payload.username || '',
        phoneNumber: '', // مش موجود في token، ممكن تجيبه من API لو عايزة
        address: ''
      };
    } catch (e) {
      return {};
    }
  }

  // Helper: Check if product is populated
  isProductPopulated(item: ICartItem): item is ICartItem & { product: IProduct } {
    return typeof item.product === 'object' && item.product !== null;
  }

  // Helper: Get product details
  getProductName(item: ICartItem): string {
    return this.isProductPopulated(item) ? item.product.name : 'Unknown Product';
  }

  getProductImage(item: ICartItem): string {
    if (this.isProductPopulated(item) && item.product.imgURL && item.product.imgURL.length > 0) {
      return `http://localhost:3000/uploads/${item.product.imgURL[0]}`;
    }
    return 'assets/images/placeholder.png';
  }

  getProductStock(item: ICartItem): number {
    return this.isProductPopulated(item) ? item.product.stock : 0;
  }

  isOutOfStock(item: ICartItem): boolean {
    return this.getProductStock(item) === 0;
  }

  hasLowStock(item: ICartItem): boolean {
    const stock = this.getProductStock(item);
    return stock > 0 && stock < item.quantity;
  }

  // Place Order
  onPlaceOrder(): void {
    if (this.confirmForm.invalid) {
      this.error.set('Please fill all required fields correctly');
      return;
    }

    // Check stock قبل ما تبعت
    const outOfStockItems = this.cartItems().filter(item => this.isOutOfStock(item));
    if (outOfStockItems.length > 0) {
      this.error.set('Some items are out of stock. Please remove them from cart.');
      return;
    }

    const insufficientStockItems = this.cartItems().filter(item => this.hasLowStock(item));
    if (insufficientStockItems.length > 0) {
      this.error.set('Some items have insufficient stock.');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    const orderData = {
      shippingAddress: this.confirmForm.value.shippingAddress,
      customerName: this.confirmForm.value.customerName,
      phoneNumber: this.confirmForm.value.phoneNumber
    };

    this.orderService.createOrderFromCart(orderData).subscribe({
      next: (response) => {
        this.loading.set(false);
        if (response.success) {
          this.success.set('Order placed successfully! Redirecting...');
          // امسح الكارت من الـ signal
          this.cartService.resetCart();
          // روح على صفحة My Orders
          setTimeout(() => this.router.navigate(['/my-orders']), 2000);
        }
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.message || 'Failed to place order');
      }
    });
  }

  // Cancel and go back to cart
  onCancel(): void {
    this.router.navigate(['/cart']);
  }
}
