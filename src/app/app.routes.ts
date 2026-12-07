import { Routes } from '@angular/router';
import { HomePage } from './pages/home/home';
import { CatalogPage } from './pages/catalog/catalog';
import { ProductPage } from './pages/product/product';
import { CartPage } from './pages/cart/cart';
import { CheckoutPage } from './pages/checkout/checkout';
import { PaymentPage } from './pages/payment/payment';
import { ConfirmationPage } from './pages/confirmation/confirmation';
import { HistoryPage } from './pages/history/history';
import { OrderDetailPage } from './pages/order-detail/order-detail';
import { ProfilePage } from './pages/profile/profile';
import { LoginPage } from './pages/auth/login';
import { RegisterPage } from './pages/auth/register';
import { AdminDashboardPage } from './pages/admin/dashboard/dashboard';
import { AdminProductsPage } from './pages/admin/products/products';
import { AdminProductFormPage } from './pages/admin/product-form/product-form';
import { AdminOrdersPage } from './pages/admin/orders/orders';
import { AdminOrderDetailPage } from './pages/admin/order-detail/order-detail';

export const routes: Routes = [
  { path: '', component: HomePage, title: 'Fish Store | Equipamentos para pescaria' },
  { path: 'products', component: CatalogPage, title: 'Produtos | Fish Store' },
  { path: 'products/:id', component: ProductPage, title: 'Produto | Fish Store' },
  { path: 'cart', component: CartPage, title: 'Meu carrinho | Fish Store' },
  { path: 'checkout/address', component: CheckoutPage, title: 'Endere?o de entrega | Fish Store' },
  { path: 'checkout/payment', component: PaymentPage, title: 'Pagamento | Fish Store' },
  { path: 'checkout/confirmation', component: ConfirmationPage, title: 'Compra confirmada | Fish Store' },
  { path: 'account/orders', component: HistoryPage, title: 'Meus pedidos | Fish Store' },
  { path: 'account/orders/:id', component: OrderDetailPage, title: 'Detalhes do pedido | Fish Store' },
  { path: 'account/profile', component: ProfilePage, title: 'Meu perfil | Fish Store' },
  { path: 'login', component: LoginPage, title: 'Entrar | Fish Store' },
  { path: 'register', component: RegisterPage, title: 'Criar conta | Fish Store' },
  { path: 'admin', component: AdminDashboardPage, title: 'Painel | Fish Store' },
  { path: 'admin/products', component: AdminProductsPage, title: 'Produtos | Fish Store Admin' },
  { path: 'admin/products/new', component: AdminProductFormPage, title: 'Cadastrar produto | Fish Store Admin' },
  { path: 'admin/orders', component: AdminOrdersPage, title: 'Pedidos | Fish Store Admin' },
  { path: 'admin/orders/:id', component: AdminOrderDetailPage, title: 'Pedido | Fish Store Admin' },
  { path: '**', redirectTo: '' },
];
