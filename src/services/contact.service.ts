import ContactMessageModel from "../models/contact-message.model";
import { ContactInput, ContactMessage, ContactStatus } from "../types/contact";
import validateContactInput from "../utils/validate-contact-input";
import { Types } from "mongoose";
import AppError from "../utils/app-error";

class ContactService {
  public async createMessage(input: ContactInput): Promise<ContactMessage> {
    const { name, email, message } = validateContactInput(input);

    return (await ContactMessageModel.create({ name, email, message })).toObject() as ContactMessage;
  }

  public async getMessages(status?: ContactStatus): Promise<ContactMessage[]> {
    const filter = status ? { contactStatus: status } : {};
    return (await ContactMessageModel.find(filter)
      .sort({ createdAt: -1 })
      .limit(200)
      .lean()) as ContactMessage[];
  }

  public async countNewMessages(): Promise<number> {
    return ContactMessageModel.countDocuments({ contactStatus: ContactStatus.NEW });
  }

  public async markAsRead(id: string): Promise<ContactMessage> {
    if (!Types.ObjectId.isValid(id)) throw new AppError(400, "Invalid message id");
    const message = await ContactMessageModel.findByIdAndUpdate(
      id,
      { contactStatus: ContactStatus.READ },
      { new: true, runValidators: true },
    ).lean();
    if (!message) throw new AppError(404, "Contact message was not found");
    return message as ContactMessage;
  }
}

export default ContactService;
