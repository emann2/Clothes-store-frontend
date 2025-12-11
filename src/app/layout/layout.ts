import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './shared/header/header';
import { Footer } from './shared/footer/footer';

// import { Products } from './products/products';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, Header,Footer],
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class Layout {

}
