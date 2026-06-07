import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { PurchaseHistoryService } from '../../services/purchaseHistory';
import { AuthService } from '../../services/auth';
import { PurchaseHistory } from '../../models/purchaseHistory.model';

@Component({
  selector: 'app-purchase-history',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './purchaseHistory.html',
  styleUrl: './purchaseHistory.css'
})
export class PurchaseHistoryComponent implements OnInit {
  history: PurchaseHistory[] = [];
  isLoading = true;
  isInitialized = false;
  errorMessage = '';

  constructor(
    private purchaseHistoryService: PurchaseHistoryService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    this.loadHistory();
  }

  loadHistory() {
    const userId = this.authService.getUserID();
    this.purchaseHistoryService.getPurchaseHistory(userId).subscribe({
      next: (data) => {
        this.history = data;
        this.isLoading = false;
        this.isInitialized = true;
        this.cdr.detectChanges();
      },
      error: (err) => {
        // 404 means no history — not a real error
        if (err.status === 404) {
          this.history = [];
          this.isLoading = false;
          this.isInitialized = true;
        } else {
          this.errorMessage = 'Failed to load purchase history';
          this.isLoading = false;
          this.isInitialized = true;
        }
        this.cdr.detectChanges();
      }
    });
  }

  viewReceipt(orderId: number) {
    this.router.navigate(['/receipt', orderId]);
  }

  getTotalMovies(): number {
  return this.history.reduce((sum, o) => sum + o.totalItems, 0);
}

getTotalSpent(): number {
  return this.history.reduce((sum, o) => sum + o.totalAmount, 0);
}

  get hasHistory(): boolean {
    return this.history.length > 0;
  }
}