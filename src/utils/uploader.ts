import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import multer from "multer";
import AppError from "./app-error";

const makeUploader = (folder: string) => {
  const destination = path.join(process.cwd(), "uploads", folder);
  fs.mkdirSync(destination, { recursive: true });

  const storage = multer.diskStorage({
    destination: (_req, _file, callback) => callback(null, destination),
    filename: (_req, file, callback) =>
      callback(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`),
  });

  return multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, callback) => {
      const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
      const allowedExtensions = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);
      if (
        !allowedTypes.has(file.mimetype.toLowerCase()) ||
        !allowedExtensions.has(path.extname(file.originalname).toLowerCase())
      ) {
        return callback(new AppError(400, "Only image files are allowed"));
      }
      callback(null, true);
    },
  });
};

export default makeUploader;
