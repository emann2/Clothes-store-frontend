// src/app/features/cart/cart.component.ts
import { Component, OnInit, inject, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { ICart, ICartItem } from '../../core/models/cart';
import { IProduct } from '../../core/models/products';
import { Header } from '../shared/header/header';

@Component({
  selector: 'app-cart',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './cart.html',
  styleUrls: ['./cart.css']
})
export class Cart implements OnInit {
  private cartService = inject(CartService);
  private router = inject(Router);

  // Signals from service
  cart = this.cartService.cartSignal;
  loading = this.cartService.loadingSignal;
  error = this.cartService.errorSignal;

  // Local signals
  couponCode = signal<string>('');
  isApplyingCoupon = signal<boolean>(false);

  // Computed values
  itemCount = computed(() => this.cart().items.length);
  totalQuantity = computed(() =>
    this.cart().items.reduce((sum, item) => sum + item.quantity, 0)
  );
  subtotal = computed(() => this.cart().cartTotal);

  shipping = computed(() => {
    const total = this.subtotal();
    const count = this.itemCount();
    if (count === 0) return 0;
    return total > 100 ? 0 : 10;
  });

  tax = computed(() => this.subtotal() * 0.14);

  discount = computed(() => {
    const code = this.couponCode().toUpperCase();
    const subtotal = this.subtotal();

    switch(code) {
      case 'WELCOME10': return subtotal * 0.1;
      case 'SAVE20': return 20;
      case 'SUMMER15': return subtotal * 0.15;
      default: return 0;
    }
  });

  finalTotal = computed(() => {
    return this.subtotal() + this.shipping() + this.tax() - this.discount();
  });

  ngOnInit(): void {
    console.log('cart init');

    this.loadCart();
  }

  loadCart(): void {
    console.log('cart loading...');

    if (!this.cartService.isLoggedIn()) {
      console.log('User not logged in, redirecting to login page...');
      this.router.navigate(['/login']);
      return;
    }
    this.cartService.getMyCart().subscribe({
      next: () => console.log('Cart loaded successfully'),
      error: (err) => console.error('Failed to load cart:', err)
    });
  }

  isProductPopulated(item: ICartItem): item is ICartItem & { product: IProduct } {
    return this.cartService.isProductPopulated(item);
  }

  getProductId(item: ICartItem): string {
    return this.cartService.getProductId(item);
  }

  increase(item: ICartItem): void {
    const productId = this.getProductId(item);
    const newQuantity = item.quantity + 1;

    // Check stock if product is populated
    if (this.isProductPopulated(item) && newQuantity > item.product.stock) {
      alert(`Only ${item.product.stock} items available in stock`);
      return;
    }

    this.cartService.updateQuantity(productId, newQuantity).subscribe({
      error: (err) => alert('Failed to update quantity')
    });
  }

  decrease(item: ICartItem): void {
    const productId = this.getProductId(item);
    const newQuantity = item.quantity - 1;

    if (newQuantity <= 0) {
      this.removeItem(item);
      return;
    }

    this.cartService.updateQuantity(productId, newQuantity).subscribe({
      error: (err) => alert('Failed to update quantity')
    });
  }

  removeItem(item: ICartItem): void {
    const productId = this.getProductId(item);
    const productName = this.isProductPopulated(item) ? item.product.name : 'this item';

    if (confirm(`[translate:هل تريد حذف] ${productName} [translate:من السلة؟]`)) {
      this.cartService.removeItem(productId).subscribe({
        next: () => alert('[translate:تم الحذف بنجاح]'),
        error: (err) => alert('[translate:فشل الحذف]')
      });
    }
  }

  clearCart(): void {
    if (confirm('[translate:هل تريد حذف جميع المنتجات من السلة؟]')) {
      this.cartService.clearCart().subscribe({
        next: () => alert('[translate:تم تفريغ السلة]'),
        error: (err) => alert('[translate:فشل تفريغ السلة]')
      });
    }
  }
  // في cart.component.ts
  goToConfirmOrder(): void {
    this.router.navigate(['/confirm-order']);
  }

  applyCoupon(): void {
    const code = this.couponCode().toUpperCase();
    if (!code) {
      alert('[translate:من فضلك أدخل كود الكوبون]');
      return;
    }

    this.isApplyingCoupon.set(true);

    // Simulate coupon validation
    setTimeout(() => {
      const validCoupons = ['WELCOME10', 'SAVE20', 'SUMMER15'];
      if (validCoupons.includes(code)) {
        alert(`[translate:تم تطبيق الكوبون] ${code} [translate:بنجاح]!`);
      } else {
        alert('[translate:كود الكوبون غير صحيح]');
        this.couponCode.set('');
      }
      this.isApplyingCoupon.set(false);
    }, 500);
  }

  selectCoupon(code: string): void {
    this.couponCode.set(code);
    this.applyCoupon();
  }

  proceedToCheckout(): void {
    if (this.itemCount() === 0) {
      alert('[translate:السلة فارغة]!');
      return;
    }

    if (this.finalTotal() <= 0) {
      alert('[translate:المجموع يجب أن يكون أكبر من صفر]');
      return;
    }

    this.router.navigate(['/confirm-order']);
  }

  continueShopping(): void {
    this.router.navigate(['/products']);
  }

  viewProduct(slug: string): void {
    this.router.navigate(['/products', slug]);
  }

  getItemTotal(item: ICartItem): number {
    return item.total;
  }
}
