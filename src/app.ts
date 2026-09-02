import express from "express";
import path from "path";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import router from "./router";
import errorHandler from "./utils/error-handler";

const app = express();

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    credentials: true,
    origin: process.env.FRONTEND_URL ?? "http://localhost:3000",
  }),
);
app.use(cookieParser());
app.use(morgan(":method :url :status :response-time ms"));

app.use("/api", router);

app.get("/", (_req, res) => {
  res.json({ message: "Collesium backend is running" });
});

app.use(errorHandler);

export default app;
