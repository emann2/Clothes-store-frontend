import { Component } from '@angular/core';
import { Home } from '../home/home';
import { About } from '../about/about';
import { ProductLanding } from '../product-landing/product-landing';
import { Bestselling } from '../bestselling/bestselling';
import { FeedBack } from '../feedback/feedback';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-landing-page',
  imports: [Home,About,ProductLanding,Bestselling,FeedBack,RouterOutlet],
  templateUrl: './landing-page.html',
  styleUrl: './landing-page.css',
})
export class LandingPage {

}
