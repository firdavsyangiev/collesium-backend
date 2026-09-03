import { Types } from "mongoose";

export enum ProductStatus {
  PAUSE = "PAUSE",
  PROCESS = "PROCESS",
  DELETE = "DELETE",
}

export enum ProductCollection {
  APPAREL = "APPAREL",
  FOOTWEAR = "FOOTWEAR",
  NUTRITION = "NUTRITION",
  EQUIPMENT = "EQUIPMENT",
  ACCESSORIES = "ACCESSORIES",
  OTHER = "OTHER",
}

export enum ProductSize {
  XS = "XS",
  SMALL = "SMALL",
  MEDIUM = "MEDIUM",
  LARGE = "LARGE",
  XL = "XL",
  XXL = "XXL",
  ONE_SIZE = "ONE_SIZE",
  SHOE_36 = "36",
  SHOE_37 = "37",
  SHOE_38 = "38",
  SHOE_39 = "39",
  SHOE_40 = "40",
  SHOE_41 = "41",
  SHOE_42 = "42",
  SHOE_43 = "43",
  SHOE_44 = "44",
  SHOE_45 = "45",
  SHOE_46 = "46",
}

export enum ProductVolume {
  HALF = 0.5,
  ONE = 1,
  ONE_POINT_TWO = 1.2,
  ONE_POINT_FIVE = 1.5,
  TWO = 2,
}

export interface Product {
  _id: Types.ObjectId;
  productStatus: ProductStatus;
  productCollection: ProductCollection;
  productName: string;
  productPrice: number;
  productLeftCount: number;
  productSize: ProductSize;
  productVolume?: ProductVolume;
  productDesc: string;
  productImages: string[];
  productView: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductInput {
  productCollection: ProductCollection;
  productName: string;
  productPrice: number;
  productLeftCount: number;
  productSize?: ProductSize;
  productVolume?: ProductVolume;
  productDesc: string;
  productImages?: string[];
}

export interface ProductUpdateInput extends Partial<ProductInput> {
  productStatus?: ProductStatus;
}

export interface ProductVariantInput {
  productSize: ProductSize;
  productLeftCount: number;
}

export interface ProductInquiry {
  page: number;
  limit: number;
  order: "createdAt" | "productPrice" | "productView";
  direction: 1 | -1;
  productCollection?: ProductCollection;
  productSize?: ProductSize;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
}
