import { Types } from "mongoose";
import ProductModel from "../models/product.model";
import {
  Product,
  ProductCollection,
  ProductInput,
  ProductInquiry,
  ProductSize,
  ProductStatus,
  ProductUpdateInput,
} from "../types/product";
import AppError from "../utils/app-error";
import ViewModel from "../models/view.model";
import { InteractionGroup } from "../types/community";

class ProductService {
  private readonly productModel = ProductModel;
  private readonly footwearSizes = [
    ProductSize.SHOE_36,
    ProductSize.SHOE_37,
    ProductSize.SHOE_38,
    ProductSize.SHOE_39,
    ProductSize.SHOE_40,
    ProductSize.SHOE_41,
    ProductSize.SHOE_42,
    ProductSize.SHOE_43,
    ProductSize.SHOE_44,
    ProductSize.SHOE_45,
    ProductSize.SHOE_46,
  ];

  public async getProducts(inquiry: ProductInquiry): Promise<Product[]> {
    const match: Record<string, unknown> = {
      productStatus: ProductStatus.PROCESS,
    };
    if (inquiry.productCollection)
      match.productCollection = inquiry.productCollection;
    if (inquiry.productSize) match.productSize = inquiry.productSize;
    if (inquiry.search)
      match.productName = { $regex: inquiry.search, $options: "i" };
    if (inquiry.minPrice !== undefined || inquiry.maxPrice !== undefined) {
      const price: Record<string, number> = {};
      if (inquiry.minPrice !== undefined) price.$gte = inquiry.minPrice;
      if (inquiry.maxPrice !== undefined) price.$lte = inquiry.maxPrice;
      match.productPrice = price;
    }

    return (await this.productModel
      .find(match)
      .sort({ [inquiry.order]: inquiry.direction })
      .skip((inquiry.page - 1) * inquiry.limit)
      .limit(inquiry.limit)
      .lean()
      .exec()) as Product[];
  }

  public async getProduct(id: string, memberId?: string): Promise<Product> {
    if (!Types.ObjectId.isValid(id)) throw new AppError(400, "Invalid product id");
    const product = await this.productModel
      .findOne({ _id: id, productStatus: ProductStatus.PROCESS })
      .exec();
    if (!product) throw new AppError(404, "Product was not found");
    if (memberId) {
      const view = await ViewModel.updateOne(
        { memberId, viewRefId: id, viewGroup: InteractionGroup.PRODUCT },
        { $setOnInsert: { memberId, viewRefId: id, viewGroup: InteractionGroup.PRODUCT } },
        { upsert: true },
      );
      if (view.upsertedCount > 0) {
        product.productView += 1;
        await product.save();
      }
    }
    return product.toObject() as Product;
  }

  public async getAllProducts(): Promise<Product[]> {
    return (await this.productModel.find().sort({ createdAt: -1 }).lean().exec()) as Product[];
  }

  public async createProduct(input: ProductInput): Promise<Product> {
    try {
      if (input.productCollection === ProductCollection.FOOTWEAR) {
        if (!input.productSize || !this.footwearSizes.includes(input.productSize))
          throw new AppError(400, "Select a footwear size between 36 and 46");
      }

      if (input.productCollection !== ProductCollection.NUTRITION)
        delete input.productVolume;

      return (await this.productModel.create(input)).toObject() as Product;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(400, "Product could not be created");
    }
  }

  public async updateProduct(
    id: string,
    input: ProductUpdateInput,
  ): Promise<Product> {
    if (!Types.ObjectId.isValid(id)) throw new AppError(400, "Invalid product id");
    try {
      const product = await this.productModel
        .findByIdAndUpdate(id, input, { new: true, runValidators: true })
        .lean()
        .exec();
      if (!product) throw new AppError(404, "Product was not found");
      return product as Product;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(400, "Product could not be updated");
    }
  }
}

export default ProductService;
