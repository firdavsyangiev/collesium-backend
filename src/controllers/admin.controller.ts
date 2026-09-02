import { NextFunction, Request, Response } from "express";
import MemberService from "../services/member.service";
import OrderService from "../services/order.service";
import ProductService from "../services/product.service";
import {
  LoginInput,
  Member,
  MemberInput,
  MemberStatus,
  MemberType,
} from "../types/member";
import { OrderStatus } from "../types/order";
import { ProductInput, ProductStatus } from "../types/product";
import AppError from "../utils/app-error";

const memberService = new MemberService();
const productService = new ProductService();
const orderService = new OrderService();
const getSession = (req: Request) =>
  req.session as typeof req.session & { member?: Member };

const redirectWithError = (res: Response, path: string, error: unknown) => {
  const message = error instanceof Error ? error.message : "Something went wrong";
  res.redirect(`${path}?error=${encodeURIComponent(message)}`);
};

const adminController = {
  verifySession: (req: Request, res: Response, next: NextFunction) => {
    if (getSession(req).member?.memberType !== MemberType.ADMIN)
      return res.redirect("/admin/login");
    next();
  },

  getSignup: (_req: Request, res: Response) => res.render("admin/signup"),
  processSignup: async (req: Request, res: Response) => {
    try {
      const admin = await memberService.createFirstAdmin(req.body as MemberInput);
      getSession(req).member = admin;
      res.redirect("/admin");
    } catch (error) {
      redirectWithError(res, "/admin/signup", error);
    }
  },

  getLogin: (_req: Request, res: Response) => res.render("admin/login"),
  processLogin: async (req: Request, res: Response) => {
    try {
      getSession(req).member = await memberService.adminLogin(req.body as LoginInput);
      res.redirect("/admin");
    } catch (error) {
      redirectWithError(res, "/admin/login", error);
    }
  },

  logout: (req: Request, res: Response, next: NextFunction) => {
    req.session.destroy((error) => {
      if (error) return next(error);
      res.redirect("/admin/login");
    });
  },

  home: (_req: Request, res: Response) => res.render("admin/home"),

  users: async (_req: Request, res: Response, next: NextFunction) => {
    try {
      res.render("admin/users", { users: await memberService.getUsers(), MemberStatus });
    } catch (error) {
      next(error);
    }
  },

  updateUser: async (req: Request, res: Response) => {
    try {
      await memberService.updateUserStatus(String(req.params.id), req.body.memberStatus);
      res.redirect("/admin/users");
    } catch (error) {
      redirectWithError(res, "/admin/users", error);
    }
  },

  products: async (_req: Request, res: Response, next: NextFunction) => {
    try {
      res.render("admin/products", {
        products: await productService.getAllProducts(),
        ProductStatus,
      });
    } catch (error) {
      next(error);
    }
  },

  createProduct: async (req: Request, res: Response) => {
    try {
      const input = req.body as ProductInput;
      input.productImages = (req.files as Express.Multer.File[] | undefined)?.map(
        (file) => `/uploads/products/${file.filename}`,
      );
      await productService.createProduct(input);
      res.redirect("/admin/products");
    } catch (error) {
      redirectWithError(res, "/admin/products", error);
    }
  },

  updateProduct: async (req: Request, res: Response) => {
    try {
      await productService.updateProduct(String(req.params.id), req.body);
      res.redirect("/admin/products");
    } catch (error) {
      redirectWithError(res, "/admin/products", error);
    }
  },

  orders: async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.render("admin/orders", {
        orders: await orderService.getOrders(null, {
          page: Math.max(Number(req.query.page) || 1, 1),
          limit: 100,
          orderStatus: req.query.orderStatus as OrderStatus | undefined,
        }),
        OrderStatus,
      });
    } catch (error) {
      next(error);
    }
  },

  updateOrder: async (req: Request, res: Response) => {
    try {
      await orderService.updateOrderStatus(String(req.params.id), req.body.orderStatus);
      res.redirect("/admin/orders");
    } catch (error) {
      redirectWithError(res, "/admin/orders", error);
    }
  },
};

export default adminController;
