import "dotenv/config";
import mongoose from "mongoose";
import app from "./app";

const port = process.env.PORT ?? 3001;
const mongoUrl = process.env.MONGO_URL;
const jwtSecret = process.env.JWT_SECRET;
const sessionSecret = process.env.SESSION_SECRET;

if (!mongoUrl) {
  throw new Error("MONGO_URL is not defined in the .env file");
}

if (!jwtSecret) {
  throw new Error("JWT_SECRET is not defined in the .env file");
}

if (!sessionSecret) {
  throw new Error("SESSION_SECRET is not defined in the .env file");
}

mongoose
  .connect(mongoUrl, { dbName: "Collesium" })
  .then(() => {
    console.log("MongoDB connection succeeded");

    app.listen(port, () => {
      console.log(`Collesium backend is running on port ${port}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error);
  });
