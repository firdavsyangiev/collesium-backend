import fs from "fs";
import path from "path";
import multer from "multer";
import { v4 as uuid } from "uuid";
import AppError from "./app-error";

const makeUploader = (folder: string) => {
  const destination = path.join(process.cwd(), "uploads", folder);
  fs.mkdirSync(destination, { recursive: true });

  const storage = multer.diskStorage({
    destination: (_req, _file, callback) => callback(null, destination),
    filename: (_req, file, callback) =>
      callback(null, `${uuid()}${path.extname(file.originalname)}`),
  });

  return multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, callback) => {
      if (!file.mimetype.startsWith("image/")) {
        return callback(new AppError(400, "Only image files are allowed"));
      }
      callback(null, true);
    },
  });
};

export default makeUploader;
