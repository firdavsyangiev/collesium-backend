import { NextFunction, Request, Response } from "express";
import MemberService from "../services/member.service";
import { MemberInput } from "../types/member";

const memberService = new MemberService();

const memberController = {
  signup: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const input: MemberInput = req.body;
      const member = await memberService.signup(input);

      res.status(201).json({ member });
    } catch (error) {
      next(error);
    }
  },
};

export default memberController;
