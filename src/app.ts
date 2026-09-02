import express from "express";
import router from "./router";
import errorHandler from "./utils/error-handler";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);

app.get("/", (_req, res) => {
  res.json({ message: "Collesium backend is running" });
});

app.use(errorHandler);

export default app;
