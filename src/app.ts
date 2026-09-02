import express from "express";
import memberRouter from "./routes/member.routes";
import errorHandler from "./utils/error-handler";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/members", memberRouter);

app.get("/", (_req, res) => {
  res.json({ message: "Collesium backend is running" });
});

app.use(errorHandler);

export default app;
