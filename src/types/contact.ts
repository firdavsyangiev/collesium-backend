import { ObjectId } from "mongoose";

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
  _id: ObjectId;
  contactStatus: ContactStatus;
  createdAt: Date;
  updatedAt: Date;
}
