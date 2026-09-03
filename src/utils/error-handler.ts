import { ErrorRequestHandler } from "express";
import { MulterError } from "multer";
import mongoose from "mongoose";
import AppError from "./app-error";

const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  let statusCode = 500;
  let message = "Internal server error";

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
  } else if (error instanceof MulterError) {
    statusCode = 400;
    message = error.message;
  } else if (error instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = error.message;
  } else if ((error as { code?: number })?.code === 11000) {
    statusCode = 409;
    message = "A record with this value already exists";
  }

  if (statusCode === 500) {
    console.error(`Unhandled error on ${req.method} ${req.originalUrl}:`, error);
  }

  res.status(statusCode).json({
    error: {
      message,
    },
  });
};

export default errorHandler;
