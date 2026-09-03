import { ObjectId } from "mongoose";
import { Product } from "./product";

export enum OrderStatus {
  PAUSE = "PAUSE",
  PROCESS = "PROCESS",
  FINISH = "FINISH",
  DELETE = "DELETE",
}

export interface OrderItemRequest {
  productId: string;
  itemQuantity: number;
}

export interface OrderCreateInput {
  items: OrderItemRequest[];
  recipientName: string;
  recipientPhone: string;
  deliveryAddress: string;
}

export interface OrderItem {
  _id: ObjectId;
  itemQuantity: number;
  itemPrice: number;
  orderId: ObjectId;
  productId: ObjectId;
}

export interface Order {
  _id: ObjectId;
  orderTotal: number;
  orderDelivery: number;
  orderStatus: OrderStatus;
  memberId: ObjectId;
  recipientName: string;
  recipientPhone: string;
  deliveryAddress: string;
  orderItems?: OrderItem[];
  productData?: Product[];
  memberData?: {
    memberNick: string;
    memberPhone: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderInquiry {
  page: number;
  limit: number;
  orderStatus?: OrderStatus;
  memberId?: string;
}
