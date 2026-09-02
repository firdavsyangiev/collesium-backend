import { NextFunction, Request, Response } from "express";
import CommunityService from "../services/community.service";
import { ArticleCategory, ArticleInput } from "../types/community";
import { ExtendedRequest } from "../types/member";
import AppError from "../utils/app-error";

const communityService = new CommunityService();

const communityController = {
  getArticles: async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.status(200).json(
        await communityService.getArticles({
          page: Math.max(Number(req.query.page) || 1, 1),
          limit: Math.min(Math.max(Number(req.query.limit) || 10, 1), 100),
          category: req.query.category as ArticleCategory | undefined,
          search: req.query.search ? String(req.query.search) : undefined,
        }),
      );
    } catch (error) {
      next(error);
    }
  },

  getArticle: async (req: ExtendedRequest, res: Response, next: NextFunction) => {
    try {
      res.status(200).json(
        await communityService.getArticle(
          String(req.params.id),
          req.member?._id.toString(),
        ),
      );
    } catch (error) {
      next(error);
    }
  },

  createArticle: async (req: ExtendedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.member) throw new AppError(401, "Authentication is required");
      const input: ArticleInput = req.body;
      input.articleImage = (req.files as Express.Multer.File[] | undefined)?.map(
        (file) => `/uploads/articles/${file.filename}`,
      );
      res.status(201).json({
        article: await communityService.createArticle(req.member._id.toString(), input),
      });
    } catch (error) {
      next(error);
    }
  },

  updateArticle: async (req: ExtendedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.member) throw new AppError(401, "Authentication is required");
      const input = req.body;
      if (req.files)
        input.articleImage = (req.files as Express.Multer.File[]).map(
          (file) => `/uploads/articles/${file.filename}`,
        );
      res.status(200).json({
        article: await communityService.updateArticle(
          req.member,
          String(req.params.id),
          input,
        ),
      });
    } catch (error) {
      next(error);
    }
  },

  toggleArticleLike: async (req: ExtendedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.member) throw new AppError(401, "Authentication is required");
      res.status(200).json(
        await communityService.toggleArticleLike(
          req.member._id.toString(),
          String(req.params.id),
        ),
      );
    } catch (error) {
      next(error);
    }
  },

  toggleFollow: async (req: ExtendedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.member) throw new AppError(401, "Authentication is required");
      res.status(200).json(
        await communityService.toggleFollow(
          req.member._id.toString(),
          String(req.params.id),
        ),
      );
    } catch (error) {
      next(error);
    }
  },

  getFollowers: async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.status(200).json(await communityService.getFollowers(String(req.params.id)));
    } catch (error) {
      next(error);
    }
  },

  getFollowing: async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.status(200).json(await communityService.getFollowing(String(req.params.id)));
    } catch (error) {
      next(error);
    }
  },
};

export default communityController;
