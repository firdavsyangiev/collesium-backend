import { NextFunction, Request, Response } from "express";
import ProductService from "../services/product.service";
import {
  ProductCollection,
  ProductInquiry,
  ProductInput,
  ProductSize,
  ProductUpdateInput,
} from "../types/product";
import { ExtendedRequest } from "../types/member";

const productService = new ProductService();

const productController = {
  getProducts: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = Math.max(Number(req.query.page) || 1, 1);
      const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 100);
      const requestedOrder = String(req.query.order || "createdAt");
      const allowedOrders = ["createdAt", "productPrice", "productView"];
      const inquiry: ProductInquiry = {
        page,
        limit,
        order: (allowedOrders.includes(requestedOrder)
          ? requestedOrder
          : "createdAt") as ProductInquiry["order"],
        direction: req.query.direction === "asc" ? 1 : -1,
      };
      if (req.query.productCollection)
        inquiry.productCollection = req.query.productCollection as ProductCollection;
      if (req.query.productSize)
        inquiry.productSize = req.query.productSize as ProductSize;
      if (req.query.minPrice !== undefined)
        inquiry.minPrice = Number(req.query.minPrice);
      if (req.query.maxPrice !== undefined)
        inquiry.maxPrice = Number(req.query.maxPrice);
      if (req.query.search) inquiry.search = String(req.query.search);

      res.status(200).json(await productService.getProducts(inquiry));
    } catch (error) {
      next(error);
    }
  },

  getProduct: async (req: ExtendedRequest, res: Response, next: NextFunction) => {
    try {
      res.status(200).json(
        await productService.getProduct(
          String(req.params.id),
          req.member?._id.toString(),
        ),
      );
    } catch (error) {
      next(error);
    }
  },

  getAllProducts: async (_req: Request, res: Response, next: NextFunction) => {
    try {
      res.status(200).json(await productService.getAllProducts());
    } catch (error) {
      next(error);
    }
  },

  createProduct: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const input: ProductInput = req.body;
      input.productImages = (req.files as Express.Multer.File[] | undefined)?.map(
        (file) => `/uploads/products/${file.filename}`,
      );
      res.status(201).json({ product: await productService.createProduct(input) });
    } catch (error) {
      next(error);
    }
  },

  updateProduct: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const input: ProductUpdateInput = req.body;
      res.status(200).json({
        product: await productService.updateProduct(String(req.params.id), input),
      });
    } catch (error) {
      next(error);
    }
  },
};

export default productController;
