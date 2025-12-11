import { Routes } from '@angular/router';
import { Layout } from './layout/layout';
import { Dashboard } from './dashboard/dashboard';
import { Users } from './dashboard/users/users';
import { Home as HomeDashboard } from './dashboard/home/home';
import { Login } from './login/login';
import { SignUp } from './sign-up/sign-up';
import { Products } from './dashboard/products/products';
import { Cart } from './layout/cart/cart';
import { Products as ProductLayout } from './layout/products/products';
import { ConfirmOrder } from './layout/confirm-order/confirm-order';
import { MyOrders } from './layout/my-order-page/my-order-page';
import { Order } from './dashboard/order/order';
import { MyAccount } from './layout/my-account/my-account';
import { LandingPage } from './layout/landing-page/landing-page';
import { Testimonel } from './dashboard/testimonel/testimonel';
import { adminGuard } from './core/guardes/admin-guard-guard';

export const routes: Routes = [
  {path: '' , component:Layout,children:[
    {path:'home',component:LandingPage},
    {path:'',component:LandingPage},
    {path:'cart',component:Cart},
    {path:'products',component:ProductLayout},
    {path:'confirm-order',component:ConfirmOrder},
    {path:'my-orders',component:MyOrders},
    {path:'my-account',component:MyAccount},
  ]},


  {path:'dashboard',component:Dashboard, canActivate:[adminGuard],children:[
    {path:'home',component:HomeDashboard},
    {path:'Users',component:Users},
    {path:'Products',component:Products},
    {path:'Orders',component:Order},
    {path:'Testimonials',component:Testimonel}
  ]},
  {path:'login',component:Login},
  {path:'sign-up',component:SignUp}
];
