import mongoose, { Schema } from "mongoose";

const followSchema = new Schema(
  {
    followId: { type: Schema.Types.ObjectId, required: true, ref: "Member" },
    subscriberId: { type: Schema.Types.ObjectId, required: true, ref: "Member" },
  },
  { timestamps: true, collection: "follows" },
);

followSchema.index({ followId: 1, subscriberId: 1 }, { unique: true });
export default mongoose.model("Follow", followSchema);
