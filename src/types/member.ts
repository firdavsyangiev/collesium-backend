import { Types } from "mongoose";
import { Request } from "express";

export enum MemberType {
  USER = "USER",
  ADMIN = "ADMIN",
}

export enum MemberStatus {
  ACTIVE = "ACTIVE",
  BLOCK = "BLOCK",
  DELETE = "DELETE",
}

export interface MemberInput {
  memberNick: string;
  memberPhone: string;
  memberPassword: string;
  memberImage?: string;
  memberAddress?: string;
  memberDesc?: string;
}

export interface Member {
  _id: Types.ObjectId;
  memberType: MemberType;
  memberStatus: MemberStatus;
  memberNick: string;
  memberPhone: string;
  memberPassword?: string;
  memberImage?: string;
  memberPoints: number;
  memberAddress?: string;
  memberDesc?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface LoginInput {
  memberPhone: string;
  memberPassword: string;
}

export interface MemberUpdateInput {
  _id?: Types.ObjectId;
  memberStatus?: MemberStatus;
  memberNick?: string;
  memberPhone?: string;
  memberPassword?: string;
  memberImage?: string;
  memberPoints?: number;
  memberAddress?: string;
  memberDesc?: string;
}

export interface TopBuyer {
  _id: Types.ObjectId;
  memberNick: string;
  memberImage?: string;
  orderCount: number;
  totalSpent: number;
}

export interface ExtendedRequest extends Request {
  member?: Member;
}
