export interface IUser {
  id: number;
  name: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface IProduct {
  product_id: number;
  name: string;
  description: string;
  price: number;
  stock_quantity: number;
  created_at: string;
  updated_at: string;
}

export interface IOrder {
  order_id: number;
  user_id: number;
  status: string;
  total_price: number;
  created_at: string;
  updated_at: string;
  user?: IUser;
  items: IOrderItem[];
}

export interface IOrderItem {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  created_at: string;
  updated_at: string;
  product?: IProduct;
}

export interface IUserCreate {
  name: string;
  email: string;
  password: string;
}

export interface IProductCreate {
  name: string;
  description?: string;
  price: number;
  stock_quantity: number;
}

export interface IProductUpdate {
  name?: string;
  description?: string;
  price?: number;
  stock_quantity?: number;
}

export interface IOrderItemInput {
  product_id: number;
  quantity: number;
}

export interface IOrderCreate {
  user_id: number;
  items: IOrderItemInput[];
}

export interface IOrderDraftItem {
  product: IProduct;
  quantity: number;
}

export const OrderStatus = {
  Created: "created",
  Cancelled: "cancelled",
};

export interface IUserLogin {
  email: string;
  password: string;
}