import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PurchaseHistory } from '../models/purchaseHistory.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PurchaseHistoryService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getPurchaseHistory(userId: number): Observable<PurchaseHistory[]> {
    return this.http.get<PurchaseHistory[]>(
      `${this.apiUrl}/PurchaseHistory/${userId}`
    );
  }
}