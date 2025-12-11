// src/app/features/products/products-list/products-list.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ProductsService } from '../../core/services/products';
import { CartService } from '../../core/services/cart.service';
import { IProduct } from '../../core/models/products';

@Component({
  selector: 'app-products-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './products.html',
  styleUrls: ['./products.css']
})
export class Products implements OnInit {
  private productsService = inject(ProductsService);
  private cartService = inject(CartService);
  private router = inject(Router);

  products: IProduct[] = [];
  loading = false;
  addingToCart: string | null = null;

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading = true;
    this.productsService.getAllProducts().subscribe({
      next: (response) => {
        console.log('Products loaded:', response);
        this.products = response.data.filter(p => !p.isDeleted);
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading products:', err);
        this.loading = false;
        alert('فشل تحميل المنتجات');
      }
    });
  }

  addToCart(product: IProduct): void {
    const token = localStorage.getItem('token');

    if (!token) {
      const confirmLogin = confirm('يجب تسجيل الدخول أولاً. هل تريد الذهاب لصفحة تسجيل الدخول؟');
      if (confirmLogin) {
        this.router.navigate(['/login']);
      }
      return;
    }

    this.addingToCart = product._id;

    this.cartService.addItem(product._id, 1, product.price).subscribe({
      next: (response) => {
        console.log('Added to cart:', response);
        alert(`تمت إضافة ${product.name} للسلة بنجاح! ✅`);
        this.addingToCart = null;
      },
      error: (err) => {
        console.error('Error adding to cart:', err);
        alert('فشلت إضافة المنتج للسلة');
        this.addingToCart = null;
      }
    });
  }

  goToCart(): void {
    this.router.navigate(['/cart']);
  }

  cartItemCount(): number {
    return this.cartService.itemCount();
  }
}
