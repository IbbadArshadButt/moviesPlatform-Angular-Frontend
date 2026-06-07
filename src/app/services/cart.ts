import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Cart, AddToCartRequest } from '../models/cart.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private apiUrl = environment.apiUrl;

  // ← shared cart count across all components
  private cartCount = new BehaviorSubject<number>(0);
  cartCount$ = this.cartCount.asObservable();

  constructor(private http: HttpClient) {}

  getCart(userId: number): Observable<Cart> {
    return this.http.get<Cart>(`${this.apiUrl}/Cart/${userId}`).pipe(
      tap(cart => {
        const count = cart.items
          ? cart.items.reduce((sum, item) => sum + item.quantity, 0)
          : 0;
        this.cartCount.next(count);  // ← update shared count
      })
    );
  }

  addToCart(userId: number, request: AddToCartRequest): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/Cart/${userId}`,
      request,
      { responseType: 'text' }
    ).pipe(
      tap(() => {
        // increment count immediately without API call
        this.cartCount.next(this.cartCount.value + 1);
      })
    );
  }

  removeFromCart(userId: number, cartItemId: number): Observable<any> {
    return this.http.delete(
      `${this.apiUrl}/Cart/${userId}/item/${cartItemId}`,
      { responseType: 'text' }
    );
  }

  updateCartCount(count: number) {
    this.cartCount.next(count);
  }

  clearCartCount() {
    this.cartCount.next(0);
  }
}