export interface Cart {
  items: CartItem[] | null;
  totalAmount: number;
}

export interface CartItem {
  cartItemID: number; 
  movieID: number;
  movieTitle: string;
  quantity: number;
  unitPrice: number;     
  subTotal: number;
}

export interface AddToCartRequest {
  movieID: number;
  quantity: number;
  unitPrice: number;
}

export interface RemoveFromCartRequest {
  cartItemID: number;
}