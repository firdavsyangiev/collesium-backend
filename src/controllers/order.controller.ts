import { NextFunction, Request, Response } from "express";
import OrderService from "../services/order.service";
import { ExtendedRequest } from "../types/member";
import { OrderInquiry, OrderStatus } from "../types/order";
import AppError from "../utils/app-error";

const orderService = new OrderService();
const getInquiry = (req: Request): OrderInquiry => ({
  page: Math.max(Number(req.query.page) || 1, 1),
  limit: Math.min(Math.max(Number(req.query.limit) || 10, 1), 100),
  orderStatus: req.query.orderStatus as OrderStatus | undefined,
  memberId: req.query.memberId ? String(req.query.memberId) : undefined,
});

const orderController = {
  createOrder: async (req: ExtendedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.member) throw new AppError(401, "Authentication is required");
      const order = await orderService.createOrder(req.member._id.toString(), req.body);
      res.status(201).json({ order });
    } catch (error) {
      next(error);
    }
  },

  getMyOrders: async (req: ExtendedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.member) throw new AppError(401, "Authentication is required");
      res.status(200).json(await orderService.getOrders(req.member._id.toString(), getInquiry(req)));
    } catch (error) {
      next(error);
    }
  },

  cancelOrder: async (req: ExtendedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.member) throw new AppError(401, "Authentication is required");
      res.status(200).json({
        order: await orderService.cancelOrder(req.member._id.toString(), String(req.params.id)),
      });
    } catch (error) {
      next(error);
    }
  },

  getAllOrders: async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.status(200).json(await orderService.getOrders(null, getInquiry(req)));
    } catch (error) {
      next(error);
    }
  },

  updateOrderStatus: async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.status(200).json({
        order: await orderService.updateOrderStatus(
          String(req.params.id),
          req.body.orderStatus as OrderStatus,
        ),
      });
    } catch (error) {
      next(error);
    }
  },
};

export default orderController;
