import { NextFunction, Request, Response } from "express";
import ContactService from "../services/contact.service";

const contactService = new ContactService();

const contactController = {
  createMessage: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const contact = await contactService.createMessage(req.body);
      res.status(201).json({
        contact: { _id: contact._id, contactStatus: contact.contactStatus },
        message: "Your message has been received",
      });
    } catch (error) {
      next(error);
    }
  },
};

export default contactController;
