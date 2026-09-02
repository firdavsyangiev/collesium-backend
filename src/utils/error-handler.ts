import { ErrorRequestHandler } from "express";
import AppError from "./app-error";

const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  const statusCode = error instanceof AppError ? error.statusCode : 500;
  const message =
    error instanceof AppError ? error.message : "Internal server error";

  res.status(statusCode).json({
    error: {
      message,
    },
  });
};

export default errorHandler;
