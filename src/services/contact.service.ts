import ContactMessageModel from "../models/contact-message.model";
import { ContactInput, ContactMessage } from "../types/contact";
import AppError from "../utils/app-error";

class ContactService {
  public async createMessage(input: ContactInput): Promise<ContactMessage> {
    const name = String(input?.name ?? "").trim();
    const email = String(input?.email ?? "").trim().toLowerCase();
    const message = String(input?.message ?? "").trim();

    if (name.length < 2 || name.length > 80)
      throw new AppError(400, "Name must be between 2 and 80 characters");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160)
      throw new AppError(400, "Enter a valid email address");
    if (message.length < 10 || message.length > 2000)
      throw new AppError(400, "Message must be between 10 and 2000 characters");

    return (await ContactMessageModel.create({ name, email, message })).toObject() as ContactMessage;
  }
}

export default ContactService;
