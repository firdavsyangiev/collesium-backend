import mongoose, { Schema } from "mongoose";
import { ArticleCategory, ArticleStatus } from "../types/community";

const articleSchema = new Schema(
  {
    articleCategory: { type: String, enum: ArticleCategory, required: true },
    articleStatus: { type: String, enum: ArticleStatus, default: ArticleStatus.ACTIVE },
    articleTitle: { type: String, required: true, trim: true },
    articleContent: { type: String, required: true },
    articleImage: { type: [String], default: [] },
    articleView: { type: Number, default: 0 },
    articleLikes: { type: Number, default: 0 },
    memberId: { type: Schema.Types.ObjectId, required: true, ref: "Member" },
  },
  { timestamps: true, collection: "boardArticles" },
);

export default mongoose.model("Article", articleSchema);
