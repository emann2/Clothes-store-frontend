// src/app/core/models/cart.model.ts
import { IProduct } from './products';

export interface ICartItem {
  product: IProduct | string;  // populated or just ID
  quantity: number;
  price: number;
  total: number;
  _id?: string;
}

export interface ICart {
  _id?: string;
  user?: string;
  items: ICartItem[];
  cartTotal: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ICartResponse {
  success: boolean;
  cart: ICart;
  message?: string;
}

export interface IGuestCartItem {
  productId: string;
  quantity: number;
  price: number;
}
