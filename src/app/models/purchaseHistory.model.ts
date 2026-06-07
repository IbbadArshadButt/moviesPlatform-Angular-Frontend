export interface PurchaseHistory {
  orderId: number;
  date: string;
  receiptNumber: string;
  movies: string;
  totalAmount: number;
  paymentStatus: string;
  totalItems: number;
}