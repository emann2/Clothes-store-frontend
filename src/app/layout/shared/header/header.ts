// src/app/shared/components/header/header.component.ts

import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { Router, RouterLink, RouterModule } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';

@Component({
  selector: 'app-header',
  imports: [RouterModule, RouterLink],
  templateUrl: './header.html',
  styleUrls: ['./header.css']
})
export class Header implements OnInit {
  private cartService = inject(CartService);
  private router = inject(Router);

  // Signals
  isLoggedIn = signal(false);
  username = signal('');
  showUserDropdown = signal(false);

  // Computed: Cart count
  cartCount = computed(() => this.cartService.totalItems());

  ngOnInit(): void {
    this.checkLoginStatus();

    // إذا كان مسجّل دخول، جيب الكارت
    if (this.isLoggedIn()) {
      this.cartService.getMyCart().subscribe();
    }
  }

  // Check if user is logged in
  checkLoginStatus(): void {
    const token = localStorage.getItem('token');
    if (token) {
      this.isLoggedIn.set(true);
      // استخرج اليوزر نيم من الـ token
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        this.username.set(payload.username || 'User');
      } catch (e) {
        this.username.set('User');
      }
    } else {
      this.isLoggedIn.set(false);
    }
  }

  // Toggle user dropdown
  toggleUserDropdown(): void {
    this.showUserDropdown.update(val => !val);
  }

  // Close dropdown when clicking outside
  closeDropdown(): void {
    this.showUserDropdown.set(false);
  }

  // Navigate to login
  goToLogin(): void {
    this.router.navigate(['/login']);
  }

  // Navigate to my account
  goToOrderPage(): void {
    this.router.navigate(['/my-orders']);
    this.closeDropdown();
  }

  // Logout
  logout(): void {
    localStorage.removeItem('token');
    this.cartService.cartSignal.set({ items: [], cartTotal: 0 });
    this.isLoggedIn.set(false);
    this.username.set('');
    this.closeDropdown();
    this.router.navigate(['/']);
  }

  // Scroll behavior
  onScroll(): void {
    const header = document.querySelector('header');
    if (window.scrollY > 50) {
      header?.classList.add('scrolled');
    } else {
      header?.classList.remove('scrolled');
    }
  }
  goToMyAccount(): void {
  this.router.navigate(['/my-account']);
  this.closeDropdown();
}

}
