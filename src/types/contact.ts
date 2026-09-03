import { Types } from "mongoose";

export enum ContactStatus {
  NEW = "NEW",
  READ = "READ",
}

export interface ContactInput {
  name: string;
  email: string;
  message: string;
}

export interface ContactMessage extends ContactInput {
  _id: Types.ObjectId;
  contactStatus: ContactStatus;
  createdAt: Date;
  updatedAt: Date;
}
