import { ContactInput } from "../types/contact";
import AppError from "./app-error";

export default function validateContactInput(input: unknown): ContactInput {
  const candidate = (input ?? {}) as Partial<ContactInput>;
  const name = String(candidate.name ?? "").trim();
  const email = String(candidate.email ?? "").trim().toLowerCase();
  const message = String(candidate.message ?? "").trim();

  if (name.length < 2 || name.length > 80)
    throw new AppError(400, "Name must be between 2 and 80 characters");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160)
    throw new AppError(400, "Enter a valid email address");
  if (message.length < 10 || message.length > 2000)
    throw new AppError(400, "Message must be between 10 and 2000 characters");

  return { name, email, message };
}
