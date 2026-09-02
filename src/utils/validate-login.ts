import { NextFunction, Request, Response } from "express";
import AppError from "./app-error";

const validateLogin = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  const { memberPhone, memberPassword } = req.body;

  if (typeof memberPhone !== "string" || !memberPhone.trim()) {
    return next(new AppError(400, "Member phone number is required"));
  }

  if (typeof memberPassword !== "string" || !memberPassword) {
    return next(new AppError(400, "Member password is required"));
  }

  req.body.memberPhone = memberPhone.trim();

  next();
};

export default validateLogin;
