import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { OrderService } from '../../services/order';
import { AuthService } from '../../services/auth';
import { Receipt } from '../../models/order.model';

@Component({
  selector: 'app-receipt',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './receipt.html',
  styleUrl: './receipt.css'
})
export class ReceiptComponent implements OnInit {
  receipt: Receipt | null = null;
  isLoading = true;
  errorMessage = '';

  constructor(
    private orderService: OrderService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    const orderId = Number(this.route.snapshot.paramMap.get('orderId'));
    if (!orderId) {
      this.router.navigate(['/movies']);
      return;
    }

    this.loadReceipt(orderId);
  }

  loadReceipt(orderId: number) {
    this.orderService.getReceipt(orderId).subscribe({
      next: (receipt) => {
        this.receipt = receipt;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Receipt error:', err);
        this.errorMessage = 'Failed to load receipt';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  printReceipt() {
    window.print();
  }
}

export { ReceiptComponent as Receipt };
