import { IProduct } from './products';
import { IUser } from './user.model';

export interface IOrderItem {
  product: string | IProduct; // ObjectId أو populated object
  quantity: number;
  price: number;
  total: number;
}

export interface IOrder {
  _id: string;
  user: string | IUser; // ObjectId أو populated object
  customerName: string;
  phoneNumber: string;
  shippingAddress: string;
  items: IOrderItem[];
  status: 'pending' | 'preparing' | 'shipping' | 'delivered' | 'cancelled';
  orderTotal: number;
  cancelledBy?: 'user' | 'admin' | null;
  cancelReason?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface IOrderResponse {
  success: boolean;
  message?: string;
  order?: IOrder;
  orders?: IOrder[];
}

export interface ICreateOrderRequest {
  shippingAddress: string;
  customerName?: string;
  phoneNumber?: string;
}




