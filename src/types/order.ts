import { Types } from "mongoose";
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
  _id: Types.ObjectId;
  itemQuantity: number;
  itemPrice: number;
  orderId: Types.ObjectId;
  productId: Types.ObjectId;
}

export interface Order {
  _id: Types.ObjectId;
  orderTotal: number;
  orderDelivery: number;
  orderStatus: OrderStatus;
  memberId: Types.ObjectId;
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
