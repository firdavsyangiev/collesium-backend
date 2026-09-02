import { NextFunction, Request, Response } from "express";
import AppError from "./app-error";

const validateSignup = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  const { memberNick, memberPhone, memberPassword } = req.body;

  if (typeof memberNick !== "string" || !memberNick.trim()) {
    return next(new AppError(400, "Member nickname is required"));
  }

  if (typeof memberPhone !== "string" || !memberPhone.trim()) {
    return next(new AppError(400, "Member phone number is required"));
  }

  if (typeof memberPassword !== "string" || !memberPassword) {
    return next(new AppError(400, "Member password is required"));
  }

  req.body.memberNick = memberNick.trim();
  req.body.memberPhone = memberPhone.trim();

  next();
};

export default validateSignup;
