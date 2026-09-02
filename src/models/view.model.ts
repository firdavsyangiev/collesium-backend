import mongoose, { Schema } from "mongoose";
import { InteractionGroup } from "../types/community";

const viewSchema = new Schema(
  {
    viewGroup: { type: String, enum: InteractionGroup, required: true },
    viewRefId: { type: Schema.Types.ObjectId, required: true },
    memberId: { type: Schema.Types.ObjectId, required: true, ref: "Member" },
  },
  { timestamps: true, collection: "views" },
);

viewSchema.index({ memberId: 1, viewRefId: 1, viewGroup: 1 }, { unique: true });
export default mongoose.model("View", viewSchema);
