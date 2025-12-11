import { Component, OnInit } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { Home } from './home/home';
import { SideBar } from './shared/side-bar/side-bar';
import { Order } from './order/order';
import { Products } from './products/products';
import { Users } from './users/users';
import { CommonModule } from '@angular/common';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  imports: [RouterOutlet,SideBar,Home,Order,Products,Users,CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard  {

}
