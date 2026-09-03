import { OrderCreateInput } from "../types/order";
import AppError from "./app-error";

export default function validateOrderInput(input: unknown): OrderCreateInput {
  const candidate = (input ?? {}) as Partial<OrderCreateInput>;
  const recipientName = String(candidate.recipientName ?? "").trim();
  const recipientPhone = String(candidate.recipientPhone ?? "").trim();
  const deliveryAddress = String(candidate.deliveryAddress ?? "").trim();

  if (!Array.isArray(candidate.items) || candidate.items.length === 0)
    throw new AppError(400, "Order items are required");
  if (recipientName.length < 2 || recipientName.length > 80)
    throw new AppError(400, "Recipient name must be between 2 and 80 characters");
  if (!/^[+0-9()\s-]{7,24}$/.test(recipientPhone))
    throw new AppError(400, "Enter a valid recipient phone number");
  if (deliveryAddress.length < 10 || deliveryAddress.length > 300)
    throw new AppError(400, "Delivery address must be between 10 and 300 characters");

  return { items: candidate.items, recipientName, recipientPhone, deliveryAddress };
}
