import mongoose, { Schema } from "mongoose";
import { OrderStatus } from "../types/order";

const orderSchema = new Schema(
  {
    orderTotal: { type: Number, required: true, min: 0 },
    orderDelivery: { type: Number, required: true, min: 0 },
    orderStatus: {
      type: String,
      enum: OrderStatus,
      default: OrderStatus.PAUSE,
    },
    memberId: { type: Schema.Types.ObjectId, required: true, ref: "Member" },
    recipientName: { type: String, required: true, trim: true, maxlength: 80 },
    recipientPhone: { type: String, required: true, trim: true, maxlength: 24 },
    deliveryAddress: { type: String, required: true, trim: true, maxlength: 300 },
  },
  { timestamps: true, collection: "orders" },
);

export default mongoose.model("Order", orderSchema);
