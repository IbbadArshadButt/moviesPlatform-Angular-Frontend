import { Routes } from '@angular/router';

import { HomeComponent } from './pages/home/home';
import { Movies } from './pages/movies/movies';
import { Admin } from './pages/admin/admin';
import { CartComponent } from './pages/cart/cart';
import { CheckoutComponent } from './pages/checkout/checkout';
import { ReceiptComponent } from './pages/receipt/receipt';
import { PurchaseHistoryComponent } from './pages/purchaseHistory/purchaseHistory';
import { LoginComponent } from './pages/login/login';
import { SignupComponent } from './pages/signup/signup';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    runGuardsAndResolvers: 'always'
  },
  { path: 'movies', component: Movies },
  { path: 'admin', component: Admin },
  { path: 'cart', component: CartComponent },
  { path: 'checkout', component: CheckoutComponent },
  { path: 'receipt/:orderId', component: ReceiptComponent },
  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },
  { path: 'purchase-history', component: PurchaseHistoryComponent },
  { path: '**', redirectTo: '' }
];