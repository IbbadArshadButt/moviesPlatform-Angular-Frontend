import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../services/cart';
import { AuthService } from '../../services/auth';
import { Cart } from '../../models/cart.model';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})
export class CartComponent implements OnInit {
  cart: Cart | null = null;
  isLoading = false;
  isInitialized = false;
  errorMessage = '';
  successMessage = '';
  removingItem: { [key: number]: boolean } = {};

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    this.loadCart();
  }

  loadCart() {
    this.isLoading = true;
    const userId = this.authService.getUserID();
    this.cartService.getCart(userId).subscribe({
      next: (cart) => {
        console.log('Cart response:', JSON.stringify(cart));  // ← temp debug
        this.cart = null;           // ← clear first
        this.cdr.detectChanges();  
        this.cart = cart;
        this.isLoading = false;
        this.isInitialized = true;
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = 'Failed to load cart';
        this.isLoading = false;
        this.isInitialized = true;
        this.cdr.detectChanges();
      }
    });
  }

  removeItem(cartItemId: number) {
  const id = Number(cartItemId);
  this.removingItem[id] = true;
  const userId = this.authService.getUserID();

  this.cartService.removeFromCart(userId, id).subscribe({
    next: () => {
      this.removingItem[id] = false;
      this.successMessage = 'Item removed from cart';
      setTimeout(() => this.successMessage = '', 3000);
      this.cart = null;
      this.isInitialized = false;
      this.loadCart();  // ← this calls getCart() which updates cartCount$
    },
    error: (err) => {
      console.error('Remove error:', err);
      this.removingItem[id] = false;
      this.errorMessage = 'Failed to remove item';
      setTimeout(() => this.errorMessage = '', 3000);
      this.cdr.detectChanges();
    }
  });
}

  // ← use subTotal from API — calculated by SP
  calculateTotal(): number {
    if (!this.cart?.items) return 0;
    return this.cart.items.reduce(
      (sum, item) => sum + item.subTotal, 0
    );
  }

  checkout() {
    this.router.navigate(['/checkout']);
  }

  get hasItems(): boolean {
    return !!this.cart?.items && this.cart.items.length > 0;
  }
}