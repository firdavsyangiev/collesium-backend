import ContactMessageModel from "../models/contact-message.model";
import { ContactInput, ContactMessage } from "../types/contact";
import validateContactInput from "../utils/validate-contact-input";

class ContactService {
  public async createMessage(input: ContactInput): Promise<ContactMessage> {
    const { name, email, message } = validateContactInput(input);

    return (await ContactMessageModel.create({ name, email, message })).toObject() as ContactMessage;
  }
}

export default ContactService;
