import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { OrderService } from '../../services/order';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { Cart } from '../../models/cart.model';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css'
})
export class CheckoutComponent implements OnInit {
  cart: Cart | null = null;
  isLoading = false;
  isPlacingOrder = false;
  isInitialized = false;
  errorMessage = '';

  constructor(
    private orderService: OrderService,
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
        if (cart.items) {
          cart.items = cart.items.map(item => ({
            ...item,
            subTotal: item.unitPrice * item.quantity
          }));
        }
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

  placeOrder() {
    const userId = this.authService.getUserID();
    this.isPlacingOrder = true;
    this.errorMessage = '';

    this.orderService.checkout({ userId }).subscribe({
      next: (receipt) => {
        this.isPlacingOrder = false;
        // navigate to receipt page with orderId
        this.router.navigate(['/receipt', receipt.orderId]);
      },
      error: (err) => {
        console.error('Checkout error:', err);
        this.isPlacingOrder = false;
        this.errorMessage = err.error?.message ?? 'Checkout failed. Please try again.';
        this.cdr.detectChanges();
      }
    });
  }

  calculateTotal(): number {
    if (!this.cart?.items) return 0;
    return this.cart.items.reduce(
      (sum, item) => sum + (item.unitPrice * item.quantity), 0
    );
  }

  get hasItems(): boolean {
    return !!this.cart?.items && this.cart.items.length > 0;
  }
}