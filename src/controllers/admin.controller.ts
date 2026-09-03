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
import { ProductCollection, ProductInput, ProductSize, ProductStatus } from "../types/product";
import AppError from "../utils/app-error";
import ContactService from "../services/contact.service";
import { ContactStatus } from "../types/contact";

const memberService = new MemberService();
const productService = new ProductService();
const orderService = new OrderService();
const contactService = new ContactService();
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
    res.locals.admin = getSession(req).member;
    res.locals.currentPath = req.path;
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

  home: async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const [users, products, orders, newMessages] = await Promise.all([
        memberService.getUsers(),
        productService.getAllProducts(),
        orderService.getOrders(null, { page: 1, limit: 100 }),
        contactService.countNewMessages(),
      ]);
      res.render("admin/home", {
        dashboard: {
          totalUsers: users.length,
          activeUsers: users.filter((user) => user.memberStatus === MemberStatus.ACTIVE).length,
          totalProducts: products.length,
          activeProducts: products.filter((product) => product.productStatus === ProductStatus.PROCESS).length,
          totalOrders: orders.length,
          pendingOrders: orders.filter((order) => order.orderStatus === OrderStatus.PAUSE).length,
          newMessages,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  users: async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const users = await memberService.getUsers();
      res.render("admin/users", {
        users,
        MemberStatus,
        userStats: {
          total: users.length,
          active: users.filter((user) => user.memberStatus === MemberStatus.ACTIVE).length,
          blocked: users.filter((user) => user.memberStatus === MemberStatus.BLOCK).length,
        },
      });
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
      const products = await productService.getAllProducts();
      res.render("admin/products", {
        products,
        ProductStatus,
        productStats: {
          total: products.length,
          active: products.filter((product) => product.productStatus === ProductStatus.PROCESS).length,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  newProduct: (_req: Request, res: Response) => res.render("admin/create-product"),

  createProduct: async (req: Request, res: Response) => {
    try {
      const input = req.body as ProductInput;
      input.productImages = (req.files as Express.Multer.File[] | undefined)?.map(
        (file) => `/uploads/products/${file.filename}`,
      );
      const usesSizes = [ProductCollection.APPAREL, ProductCollection.FOOTWEAR]
        .includes(input.productCollection);
      if (usesSizes) {
        const requestedSizes = Array.isArray(req.body.variantSize)
          ? req.body.variantSize
          : req.body.variantSize
            ? [req.body.variantSize]
            : [];
        await productService.createProductVariants(
          input,
          requestedSizes.map((size: string) => ({
            productSize: size as ProductSize,
            productLeftCount: Number(req.body[`stock_${size}`]),
            productPrice: Number(req.body[`price_${size}`]),
          })),
        );
      } else {
        input.productLeftCount = Number(req.body.productLeftCount);
        await productService.createProduct(input);
      }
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
      const orders = await orderService.getOrders(null, {
          page: Math.max(Number(req.query.page) || 1, 1),
          limit: 100,
          orderStatus: req.query.orderStatus as OrderStatus | undefined,
        });
      res.render("admin/orders", {
        orders,
        OrderStatus,
        orderStats: {
          total: orders.length,
          pending: orders.filter((order) => order.orderStatus === OrderStatus.PAUSE).length,
          processing: orders.filter((order) => order.orderStatus === OrderStatus.PROCESS).length,
          finished: orders.filter((order) => order.orderStatus === OrderStatus.FINISH).length,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  orderDetail: async (req: Request, res: Response) => {
    try {
      res.render("admin/order-detail", {
        order: await orderService.getOrderDetail(String(req.params.id)),
        OrderStatus,
      });
    } catch (error) {
      redirectWithError(res, "/admin/orders", error);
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

  messages: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const requestedStatus = req.query.contactStatus as ContactStatus | undefined;
      const status = requestedStatus && Object.values(ContactStatus).includes(requestedStatus)
        ? requestedStatus
        : undefined;
      const [messages, newCount] = await Promise.all([
        contactService.getMessages(status),
        contactService.countNewMessages(),
      ]);
      res.render("admin/messages", { messages, newCount, ContactStatus });
    } catch (error) {
      next(error);
    }
  },

  markMessageRead: async (req: Request, res: Response) => {
    try {
      await contactService.markAsRead(String(req.params.id));
      res.redirect("/admin/messages");
    } catch (error) {
      redirectWithError(res, "/admin/messages", error);
    }
  },
};

export default adminController;
