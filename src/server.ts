import "dotenv/config";
import app from "./app";

const port = process.env.PORT ?? 3001;

app.listen(port, () => {
  console.log(`Collesium backend is running on port ${port}`);
});
