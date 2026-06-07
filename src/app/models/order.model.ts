export interface CheckoutRequest {
  userId: number;
}

export interface Receipt {
  orderId: number;
  orderDate: string;
  receiptNumber: string;
  paymentStatus: string;
  items: ReceiptItem[];
  totalAmount: number;
}

export interface ReceiptItem {
  movieTitle: string;
  quantity: number;
  unitPrice: number;
  subTotal: number;
}