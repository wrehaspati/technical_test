export interface IUser {
    id: number;
    name: string;
    email: string;
    password: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface IProduct {
    productId: number;
    name: string;
    description: string;
    price: number;
    stockQuantity: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface IOrder {
    orderId: number;
    userId: number;
    status: string;
    totalPrice: number;
    createdAt: Date;
    updatedAt: Date;
    items: IOrderItem[];
}

export interface IOrderItem {
    id: number;
    orderId: number;
    productId: number;
    quantity: number;
    unitPrice: number;
    createdAt: Date;
    updatedAt: Date;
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
    stockQuantity: number;
}

export interface IProductUpdate {
    name?: string;
    description?: string;
    price?: number;
    stockQuantity?: number;
}

export interface IOrderItemInput {
    productId: number;
    quantity: number;
}

export interface IOrderCreate {
    userId: number;
    items: IOrderItemInput[];
}

export const OrderStatus = {
    Created: "created",
    Cancelled: "cancelled",
};

export interface IUserLogin {
    email: string;
    password: string;
}