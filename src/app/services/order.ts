import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CheckoutRequest, Receipt } from '../models/order.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  checkout(request: CheckoutRequest): Observable<Receipt> {
    return this.http.post<Receipt>(`${this.apiUrl}/Order`, request);
  }

  getReceipt(orderId: number): Observable<Receipt> {
    return this.http.get<Receipt>(`${this.apiUrl}/Order/receipt/${orderId}`);
  }
}