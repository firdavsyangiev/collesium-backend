import mongoose, { Schema } from "mongoose";
import { MemberStatus, MemberType } from "../types/member";

const memberSchema = new Schema(
  {
    memberType: {
      type: String,
      enum: MemberType,
      default: MemberType.USER,
    },

    memberStatus: {
      type: String,
      enum: MemberStatus,
      default: MemberStatus.ACTIVE,
    },

    memberNick: {
      type: String,
      index: { unique: true, sparse: true },
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 40,
    },

    memberPhone: {
      type: String,
      index: { unique: true, sparse: true },
      required: true,
      trim: true,
      maxlength: 24,
      match: /^[+0-9()\s-]{7,24}$/,
    },

    memberPassword: {
      type: String,
      select: false,
      required: true,
    },

    memberImage: {
      type: String,
    },

    memberPoints: {
      type: Number,
      default: 0,
    },

    memberAddress: {
      type: String,
      trim: true,
      maxlength: 300,
    },

    memberDesc: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
  },
  { timestamps: true },
);

export default mongoose.model("Member", memberSchema);
