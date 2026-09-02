import { Types } from "mongoose";
import ArticleModel from "../models/article.model";
import FollowModel from "../models/follow.model";
import LikeModel from "../models/like.model";
import MemberModel from "../models/member.model";
import ViewModel from "../models/view.model";
import {
  Article,
  ArticleCategory,
  ArticleInput,
  ArticleStatus,
  InteractionGroup,
} from "../types/community";
import { Member, MemberStatus, MemberType } from "../types/member";
import AppError from "../utils/app-error";

class CommunityService {
  public async getArticles(query: {
    page: number;
    limit: number;
    category?: ArticleCategory;
    search?: string;
  }): Promise<Article[]> {
    const match: Record<string, unknown> = { articleStatus: ArticleStatus.ACTIVE };
    if (query.category) match.articleCategory = query.category;
    if (query.search)
      match.$or = [
        { articleTitle: { $regex: query.search, $options: "i" } },
        { articleContent: { $regex: query.search, $options: "i" } },
      ];
    return (await ArticleModel.find(match)
      .sort({ createdAt: -1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit)
      .populate("memberId", "memberNick memberImage")
      .lean()) as unknown as Article[];
  }

  public async getArticle(id: string, memberId?: string): Promise<Article> {
    if (!Types.ObjectId.isValid(id)) throw new AppError(400, "Invalid article id");
    const article = await ArticleModel.findOne({
      _id: id,
      articleStatus: ArticleStatus.ACTIVE,
    }).populate("memberId", "memberNick memberImage");
    if (!article) throw new AppError(404, "Article was not found");

    if (memberId) {
      const view = await ViewModel.updateOne(
        { memberId, viewRefId: id, viewGroup: InteractionGroup.ARTICLE },
        { $setOnInsert: { memberId, viewRefId: id, viewGroup: InteractionGroup.ARTICLE } },
        { upsert: true },
      );
      if (view.upsertedCount > 0) article.articleView += 1;
      if (view.upsertedCount > 0) await article.save();
    }
    return article.toObject() as Article;
  }

  public async createArticle(memberId: string, input: ArticleInput): Promise<Article> {
    try {
      return (
        await ArticleModel.create({
          articleCategory: input.articleCategory,
          articleTitle: input.articleTitle,
          articleContent: input.articleContent,
          articleImage: input.articleImage,
          memberId,
        })
      ).toObject() as Article;
    } catch (_error) {
      throw new AppError(400, "Article could not be created");
    }
  }

  public async updateArticle(
    member: Member,
    id: string,
    input: Partial<ArticleInput> & { articleStatus?: ArticleStatus },
  ): Promise<Article> {
    if (!Types.ObjectId.isValid(id)) throw new AppError(400, "Invalid article id");
    const filter: Record<string, unknown> = { _id: id };
    if (member.memberType !== MemberType.ADMIN) filter.memberId = member._id;
    const update: Partial<ArticleInput> & { articleStatus?: ArticleStatus } = {};
    if (input.articleCategory !== undefined)
      update.articleCategory = input.articleCategory;
    if (input.articleTitle !== undefined) update.articleTitle = input.articleTitle;
    if (input.articleContent !== undefined)
      update.articleContent = input.articleContent;
    if (input.articleImage !== undefined) update.articleImage = input.articleImage;
    if (
      input.articleStatus !== undefined &&
      (input.articleStatus === ArticleStatus.DELETE ||
        member.memberType === MemberType.ADMIN)
    )
      update.articleStatus = input.articleStatus;

    const article = await ArticleModel.findOneAndUpdate(filter, update, {
      new: true,
      runValidators: true,
    }).lean();
    if (!article) throw new AppError(404, "Article was not found");
    return article as Article;
  }

  public async toggleArticleLike(memberId: string, articleId: string) {
    if (!Types.ObjectId.isValid(articleId)) throw new AppError(400, "Invalid article id");
    const article = await ArticleModel.findOne({
      _id: articleId,
      articleStatus: ArticleStatus.ACTIVE,
    });
    if (!article) throw new AppError(404, "Article was not found");

    const filter = { memberId, likeRefId: articleId, likeGroup: InteractionGroup.ARTICLE };
    const existing = await LikeModel.findOne(filter);
    if (existing) {
      await existing.deleteOne();
      article.articleLikes = Math.max(article.articleLikes - 1, 0);
    } else {
      await LikeModel.create(filter);
      article.articleLikes += 1;
    }
    await article.save();
    return { liked: !existing, articleLikes: article.articleLikes };
  }

  public async toggleFollow(subscriberId: string, followId: string) {
    if (!Types.ObjectId.isValid(followId)) throw new AppError(400, "Invalid member id");
    if (subscriberId === followId) throw new AppError(400, "You cannot follow yourself");
    const target = await MemberModel.exists({ _id: followId, memberStatus: MemberStatus.ACTIVE });
    if (!target) throw new AppError(404, "Member was not found");
    const filter = { subscriberId, followId };
    const existing = await FollowModel.findOne(filter);
    if (existing) await existing.deleteOne();
    else await FollowModel.create(filter);
    return { following: !existing };
  }

  public async getFollowers(memberId: string) {
    if (!Types.ObjectId.isValid(memberId)) throw new AppError(400, "Invalid member id");
    return FollowModel.find({ followId: memberId })
      .populate("subscriberId", "memberNick memberImage memberDesc")
      .lean();
  }

  public async getFollowing(memberId: string) {
    if (!Types.ObjectId.isValid(memberId)) throw new AppError(400, "Invalid member id");
    return FollowModel.find({ subscriberId: memberId })
      .populate("followId", "memberNick memberImage memberDesc")
      .lean();
  }
}

export default CommunityService;
