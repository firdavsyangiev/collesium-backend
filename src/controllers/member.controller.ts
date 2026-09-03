import { NextFunction, Request, Response } from "express";
import MemberService from "../services/member.service";
import {
  ExtendedRequest,
  LoginInput,
  MemberInput,
  MemberUpdateInput,
} from "../types/member";
import AuthService from "../services/auth.service";
import AppError from "../utils/app-error";

const memberService = new MemberService();
const authService = new AuthService();
const cookieOptions = {
  maxAge: 24 * 60 * 60 * 1000,
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
};

const memberController = {
  signup: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const input: MemberInput = req.body;
      const member = await memberService.signup(input);
      const accessToken = authService.createToken(member);

      res.cookie("accessToken", accessToken, cookieOptions);
      res.status(201).json({ member, accessToken });
    } catch (error) {
      next(error);
    }
  },

  login: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const input: LoginInput = req.body;
      const member = await memberService.login(input);
      const accessToken = authService.createToken(member);

      res.cookie("accessToken", accessToken, cookieOptions);
      res.status(200).json({ member, accessToken });
    } catch (error) {
      next(error);
    }
  },

  verifyAuth: async (req: ExtendedRequest, _res: Response, next: NextFunction) => {
    try {
      const authorization = req.headers.authorization;
      const token = authorization?.startsWith("Bearer ")
        ? authorization.slice(7)
        : req.cookies?.accessToken;
      if (!token) throw new AppError(401, "Authentication is required");

      const payload = authService.checkAuth(token);
      req.member = await memberService.getMemberById(payload._id);
      next();
    } catch (error) {
      next(error);
    }
  },

  verifyAdmin: (req: ExtendedRequest, _res: Response, next: NextFunction) => {
    if (req.member?.memberType !== "ADMIN") {
      return next(new AppError(403, "Admin access is required"));
    }
    next();
  },

  retrieveAuth: async (req: ExtendedRequest, _res: Response, next: NextFunction) => {
    try {
      const authorization = req.headers.authorization;
      const token = authorization?.startsWith("Bearer ")
        ? authorization.slice(7)
        : req.cookies?.accessToken;
      if (token) {
        const payload = authService.checkAuth(token);
        req.member = await memberService.getMemberById(payload._id);
      }
    } catch (_error) {
      req.member = undefined;
    }
    next();
  },

  logout: (_req: Request, res: Response) => {
    res.clearCookie("accessToken", cookieOptions);
    res.status(200).json({ logout: true });
  },

  getMemberDetail: (req: ExtendedRequest, res: Response) => {
    res.status(200).json({ member: req.member });
  },

  getTopUsers: async (_req: Request, res: Response, next: NextFunction) => {
    try {
      res.status(200).json(await memberService.getTopUsers());
    } catch (error) {
      next(error);
    }
  },

  getTopBuyers: async (_req: Request, res: Response, next: NextFunction) => {
    try {
      res.status(200).json(await memberService.getTopBuyers());
    } catch (error) {
      next(error);
    }
  },

  getPublicMember: async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.status(200).json(await memberService.getPublicMember(String(req.params.id)));
    } catch (error) {
      next(error);
    }
  },

  updateMember: async (
    req: ExtendedRequest,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      if (!req.member) throw new AppError(401, "Authentication is required");
      const input: MemberUpdateInput = req.body;
      if (req.file) input.memberImage = `/uploads/members/${req.file.filename}`;
      const member = await memberService.updateMember(
        req.member._id.toString(),
        input,
      );
      res.status(200).json({ member });
    } catch (error) {
      next(error);
    }
  },
};

export default memberController;
