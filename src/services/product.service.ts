import mongoose, { Types } from "mongoose";
import ProductModel from "../models/product.model";
import {
  Product,
  ProductCollection,
  ProductInput,
  ProductInquiry,
  ProductSize,
  ProductStatus,
  ProductUpdateInput,
  ProductVariantInput,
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
  private readonly apparelSizes = [
    ProductSize.XS,
    ProductSize.SMALL,
    ProductSize.MEDIUM,
    ProductSize.LARGE,
    ProductSize.XL,
    ProductSize.XXL,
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
      .sort({ [inquiry.order]: inquiry.direction, _id: 1 })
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
    return (await this.productModel.find().sort({ createdAt: -1, _id: 1 }).lean().exec()) as Product[];
  }

  public async createProduct(input: ProductInput): Promise<Product> {
    try {
      if (input.productCollection === ProductCollection.FOOTWEAR) {
        if (!input.productSize || !this.footwearSizes.includes(input.productSize))
          throw new AppError(400, "Select a footwear size between 36 and 46");
      }

      if (input.productCollection === ProductCollection.APPAREL) {
        if (!input.productSize || !this.apparelSizes.includes(input.productSize))
          throw new AppError(400, "Select a valid apparel size");
      }

      if (
        input.productCollection !== ProductCollection.FOOTWEAR &&
        input.productCollection !== ProductCollection.APPAREL
      ) input.productSize = ProductSize.ONE_SIZE;

      if (input.productCollection === ProductCollection.NUTRITION) {
        const productVolume = Number(input.productVolume);
        if (!Number.isFinite(productVolume) || productVolume < 0.01 || productVolume > 100)
          throw new AppError(400, "Enter a nutrition volume between 0.01 and 100 kg");
        input.productVolume = productVolume;
      } else {
        delete input.productVolume;
      }

      return (await this.productModel.create(input)).toObject() as Product;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(400, "Product could not be created");
    }
  }

  public async createProductVariants(
    input: ProductInput,
    variants: ProductVariantInput[],
  ): Promise<Product[]> {
    const allowedSizes = input.productCollection === ProductCollection.FOOTWEAR
      ? this.footwearSizes
      : input.productCollection === ProductCollection.APPAREL
        ? this.apparelSizes
        : [];
    if (allowedSizes.length === 0)
      throw new AppError(400, "This product category does not use size variants");
    if (!Array.isArray(variants) || variants.length === 0)
      throw new AppError(400, "Select at least one product size");

    const uniqueSizes = new Set<ProductSize>();
    for (const variant of variants) {
      if (!allowedSizes.includes(variant.productSize) || uniqueSizes.has(variant.productSize))
        throw new AppError(400, "Product sizes must be valid and unique");
      if (!Number.isInteger(variant.productLeftCount) || variant.productLeftCount < 0)
        throw new AppError(400, "Variant stock must be a non-negative integer");
      if (!Number.isFinite(variant.productPrice) || variant.productPrice < 0)
        throw new AppError(400, "Variant price must be a non-negative number");
      uniqueSizes.add(variant.productSize);
    }

    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      const products = await this.productModel.create(
        variants.map((variant) => ({ ...input, ...variant, productVolume: undefined })),
        { session },
      );
      await session.commitTransaction();
      return products.map((product) => product.toObject() as Product);
    } catch (error) {
      await session.abortTransaction();
      if (error instanceof AppError) throw error;
      throw new AppError(400, "Product variants could not be created");
    } finally {
      await session.endSession();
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
