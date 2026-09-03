import mongoose from "mongoose";
import OrderItemModel from "../models/order-item.model";
import OrderModel from "../models/order.model";
import ProductModel from "../models/product.model";
import MemberModel from "../models/member.model";
import { Order, OrderCreateInput, OrderInquiry, OrderStatus } from "../types/order";
import { ProductStatus } from "../types/product";
import AppError from "../utils/app-error";

class OrderService {
  public async createOrder(
    memberId: string,
    input: OrderCreateInput,
  ): Promise<Order> {
    const itemsInput = input?.items;
    const recipientName = String(input?.recipientName ?? "").trim();
    const recipientPhone = String(input?.recipientPhone ?? "").trim();
    const deliveryAddress = String(input?.deliveryAddress ?? "").trim();

    if (!Array.isArray(itemsInput) || itemsInput.length === 0)
      throw new AppError(400, "Order items are required");
    if (recipientName.length < 2 || recipientName.length > 80)
      throw new AppError(400, "Recipient name must be between 2 and 80 characters");
    if (!/^[+0-9()\s-]{7,24}$/.test(recipientPhone))
      throw new AppError(400, "Enter a valid recipient phone number");
    if (deliveryAddress.length < 10 || deliveryAddress.length > 300)
      throw new AppError(400, "Delivery address must be between 10 and 300 characters");

    const quantities = new Map<string, number>();
    for (const item of itemsInput) {
      if (!mongoose.Types.ObjectId.isValid(item.productId))
        throw new AppError(400, "Invalid product id");
      if (!Number.isInteger(item.itemQuantity) || item.itemQuantity < 1)
        throw new AppError(400, "Item quantity must be a positive integer");
      quantities.set(
        item.productId,
        (quantities.get(item.productId) ?? 0) + item.itemQuantity,
      );
    }

    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      const productIds = [...quantities.keys()];
      const products = await ProductModel.find({
        _id: { $in: productIds },
        productStatus: ProductStatus.PROCESS,
      }).session(session);

      if (products.length !== productIds.length)
        throw new AppError(400, "One or more products are unavailable");

      let subtotal = 0;
      const items = products.map((product) => {
        const itemQuantity = quantities.get(product._id.toString()) as number;
        if (product.productLeftCount < itemQuantity)
          throw new AppError(409, `${product.productName} is out of stock`);
        subtotal += product.productPrice * itemQuantity;
        return {
          productId: product._id,
          itemQuantity,
          itemPrice: product.productPrice,
        };
      });

      const orderDelivery = subtotal < 100 ? 5 : 0;
      const [order] = await OrderModel.create(
        [{
          orderTotal: subtotal + orderDelivery,
          orderDelivery,
          memberId,
          recipientName,
          recipientPhone,
          deliveryAddress,
        }],
        { session },
      );
      await OrderItemModel.insertMany(
        items.map((item) => ({ ...item, orderId: order._id })),
        { session },
      );
      const stockResult = await ProductModel.bulkWrite(
        items.map((item) => ({
          updateOne: {
            filter: { _id: item.productId, productLeftCount: { $gte: item.itemQuantity } },
            update: { $inc: { productLeftCount: -item.itemQuantity } },
          },
        })),
        { session },
      );
      if (stockResult.modifiedCount !== items.length)
        throw new AppError(409, "Product stock changed, please try again");

      await session.commitTransaction();
      return order.toObject() as Order;
    } catch (error) {
      await session.abortTransaction();
      if (error instanceof AppError) throw error;
      throw new AppError(400, "Order could not be created");
    } finally {
      await session.endSession();
    }
  }

  public async getOrders(ownerId: string | null, inquiry: OrderInquiry): Promise<Order[]> {
    const match: Record<string, unknown> = {};
    if (ownerId) match.memberId = new mongoose.Types.ObjectId(ownerId);
    if (inquiry.memberId) {
      if (!mongoose.Types.ObjectId.isValid(inquiry.memberId))
        throw new AppError(400, "Invalid member id");
      match.memberId = new mongoose.Types.ObjectId(inquiry.memberId);
    }
    match.orderStatus = inquiry.orderStatus ?? { $ne: OrderStatus.DELETE };

    return (await OrderModel.aggregate([
      { $match: match },
      { $sort: { updatedAt: -1 } },
      { $skip: (inquiry.page - 1) * inquiry.limit },
      { $limit: inquiry.limit },
      {
        $lookup: {
          from: "orderItems",
          localField: "_id",
          foreignField: "orderId",
          as: "orderItems",
        },
      },
      {
        $lookup: {
          from: "products",
          localField: "orderItems.productId",
          foreignField: "_id",
          as: "productData",
        },
      },
    ]).exec()) as Order[];
  }

  public async getOrderDetail(orderId: string): Promise<Order> {
    if (!mongoose.Types.ObjectId.isValid(orderId))
      throw new AppError(400, "Invalid order id");

    const [order] = await OrderModel.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(orderId) } },
      {
        $lookup: {
          from: "orderItems",
          localField: "_id",
          foreignField: "orderId",
          as: "orderItems",
        },
      },
      {
        $lookup: {
          from: "products",
          localField: "orderItems.productId",
          foreignField: "_id",
          as: "productData",
        },
      },
      {
        $lookup: {
          from: "members",
          localField: "memberId",
          foreignField: "_id",
          pipeline: [{ $project: { memberNick: 1, memberPhone: 1 } }],
          as: "memberData",
        },
      },
      { $set: { memberData: { $first: "$memberData" } } },
    ]).exec();

    if (!order) throw new AppError(404, "Order was not found");
    return order as Order;
  }

  public async cancelOrder(memberId: string, orderId: string): Promise<Order> {
    if (!mongoose.Types.ObjectId.isValid(orderId))
      throw new AppError(400, "Invalid order id");
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      const order = await OrderModel.findOneAndUpdate(
        { _id: orderId, memberId, orderStatus: OrderStatus.PAUSE },
        { orderStatus: OrderStatus.DELETE },
        { new: true, session },
      ).lean();
      if (!order) throw new AppError(409, "Only active orders can be cancelled");

      const items = await OrderItemModel.find({ orderId }).session(session).lean();
      await ProductModel.bulkWrite(
        items.map((item) => ({
          updateOne: {
            filter: { _id: item.productId },
            update: { $inc: { productLeftCount: item.itemQuantity } },
          },
        })),
        { session },
      );
      await session.commitTransaction();
      return order as Order;
    } catch (error) {
      await session.abortTransaction();
      if (error instanceof AppError) throw error;
      throw new AppError(400, "Order could not be cancelled");
    } finally {
      await session.endSession();
    }
  }

  public async updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order> {
    if (!mongoose.Types.ObjectId.isValid(orderId))
      throw new AppError(400, "Invalid order id");
    if (!Object.values(OrderStatus).includes(status))
      throw new AppError(400, "Invalid order status");
    const current = await OrderModel.findById(orderId).lean();
    if (!current) throw new AppError(404, "Order was not found");
    const transitions: Record<OrderStatus, OrderStatus[]> = {
      [OrderStatus.PAUSE]: [OrderStatus.PROCESS],
      [OrderStatus.PROCESS]: [OrderStatus.FINISH],
      [OrderStatus.FINISH]: [],
      [OrderStatus.DELETE]: [],
    };
    if (!transitions[current.orderStatus as OrderStatus].includes(status))
      throw new AppError(409, "This order status transition is not allowed");

    const order = await OrderModel.findOneAndUpdate(
      { _id: orderId, orderStatus: current.orderStatus },
      { orderStatus: status },
      { new: true, runValidators: true },
    ).lean();
    if (!order) throw new AppError(409, "Order status changed, please try again");
    if (status === OrderStatus.PROCESS) {
      await MemberModel.updateOne(
        { _id: order.memberId },
        { $inc: { memberPoints: 1 } },
      );
    }
    return order as Order;
  }
}

export default OrderService;
