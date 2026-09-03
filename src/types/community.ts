import { Types } from "mongoose";

export enum ArticleCategory {
  FREE = "FREE",
  TRAINING = "TRAINING",
  NUTRITION = "NUTRITION",
  STORY = "STORY",
  REVIEW = "REVIEW",
}

export enum ArticleStatus {
  ACTIVE = "ACTIVE",
  BLOCK = "BLOCK",
  DELETE = "DELETE",
}

export enum InteractionGroup {
  PRODUCT = "PRODUCT",
  MEMBER = "MEMBER",
  ARTICLE = "ARTICLE",
}

export interface ArticleInput {
  articleCategory: ArticleCategory;
  articleTitle: string;
  articleContent: string;
  articleImage?: string[];
}

export interface Article extends ArticleInput {
  _id: Types.ObjectId;
  articleStatus: ArticleStatus;
  articleView: number;
  articleLikes: number;
  memberId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}
