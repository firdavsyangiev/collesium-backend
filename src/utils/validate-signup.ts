import { NextFunction, Request, Response } from "express";
import AppError from "./app-error";
import { validateSignupInput } from "./validate-auth-input";

const validateSignup = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  try {
    req.body = validateSignupInput(req.body);
    next();
  } catch (error) {
    next(error instanceof AppError ? error : new AppError(400, "Invalid signup input"));
  }
};

export default validateSignup;
