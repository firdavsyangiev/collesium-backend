import express from "express";
import path from "path";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import session from "express-session";
import ConnectMongoDB from "connect-mongodb-session";
import routerAdmin from "./router-admin";
import AppError from "./utils/app-error";
import router from "./router";
import errorHandler from "./utils/error-handler";
import securityHeaders from "./utils/security-headers";

const app = express();
app.disable("x-powered-by");
if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);
const MongoDBStore = ConnectMongoDB(session);
const sessionStore = new MongoDBStore({
  uri: String(process.env.MONGO_URL),
  databaseName: "Collesium",
  collection: "sessions",
});

app.use(securityHeaders);
app.use(express.static(path.join(process.cwd(), "src", "public")));
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true, limit: "100kb" }));
app.use(
  cors({
    credentials: true,
    origin: process.env.FRONTEND_URL ?? "http://localhost:3000",
  }),
);
app.use(cookieParser());
app.use(morgan(":method :url :status :response-time ms"));
app.use((req, res, next) => {
  res.locals.query = req.query;
  next();
});
app.use(
  session({
    secret: String(process.env.SESSION_SECRET),
    cookie: {
      maxAge: 24 * 60 * 60 * 1000,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    },
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
  }),
);

app.use("/api", router);
app.set("views", path.join(process.cwd(), "src", "views"));
app.set("view engine", "ejs");
app.use("/admin", routerAdmin);

app.get("/", (_req, res) => {
  res.json({ message: "Collesium backend is running" });
});

app.use((_req, _res, next) => {
  next(new AppError(404, "Route was not found"));
});

app.use(errorHandler);

export default app;
