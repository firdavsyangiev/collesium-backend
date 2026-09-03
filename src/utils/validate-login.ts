import { NextFunction, Request, Response } from "express";
import AppError from "./app-error";
import { validateLoginInput } from "./validate-auth-input";

const validateLogin = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  try {
    req.body = validateLoginInput(req.body);
    next();
  } catch (error) {
    next(error instanceof AppError ? error : new AppError(400, "Invalid login input"));
  }
};

export default validateLogin;
