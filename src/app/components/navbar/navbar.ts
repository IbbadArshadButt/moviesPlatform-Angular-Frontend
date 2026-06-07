import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, NavigationEnd } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { Subscription, filter } from 'rxjs';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class NavbarComponent implements OnInit, OnDestroy {
  isLoggedIn = false;
  isAdmin = false;
  username = '';
  cartItemCount = 0;
  private routerSub: Subscription | null = null;

  constructor(
    private authService: AuthService,
    private cartService: CartService,
    private router: Router
  ) {}

  ngOnInit() {
  this.checkAuth();

  // ← subscribe to shared cart count — updates instantly
  this.cartService.cartCount$.subscribe(count => {
    this.cartItemCount = count;
  });

  // load initial count
  this.loadCartCount();

  this.routerSub = this.router.events
    .pipe(filter(e => e instanceof NavigationEnd))
    .subscribe(() => {
      this.checkAuth();
    });
}

  ngOnDestroy() {
    this.routerSub?.unsubscribe();
  }

  checkAuth() {
    const user = localStorage.getItem('user');
    if (user) {
      const parsed = JSON.parse(user);
      this.isLoggedIn = true;
      this.username   = parsed.username;
      this.isAdmin    = parsed.roleName?.toLowerCase() === 'admin';
    } else {
      this.isLoggedIn = false;
      this.isAdmin    = false;
      this.username   = '';
      this.cartItemCount = 0;
    }
  }

  loadCartCount() {
    if (!this.authService.isLoggedIn()) {
      this.cartItemCount = 0;
      return;
    }
    const userId = this.authService.getUserID();
    this.cartService.getCart(userId).subscribe({
      next: (cart) => {
        this.cartItemCount = cart.items
          ? cart.items.reduce((sum, item) => sum + item.quantity, 0)
          : 0;
      },
      error: () => {
        this.cartItemCount = 0;
      }
    });
  }

  logout() {
    localStorage.clear();
    this.isLoggedIn = false;
    this.isAdmin    = false;
    this.username   = '';
    this.cartItemCount = 0;
    this.router.navigate(['/login']);
  }
}