import "dotenv/config";
import express from "express";
import { env } from "./config/env";

const app = express();
const PORT = env.port;

app.listen(PORT, () => {
  console.log(`Server running at ${PORT}`);
});
