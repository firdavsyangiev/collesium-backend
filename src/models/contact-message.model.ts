import mongoose, { Schema } from "mongoose";
import { ContactStatus } from "../types/contact";

const contactMessageSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    message: { type: String, required: true, trim: true, minlength: 10, maxlength: 2000 },
    contactStatus: {
      type: String,
      enum: ContactStatus,
      default: ContactStatus.NEW,
    },
  },
  { timestamps: true, collection: "contactMessages" },
);

contactMessageSchema.index({ contactStatus: 1, createdAt: -1 });

export default mongoose.model("ContactMessage", contactMessageSchema);
