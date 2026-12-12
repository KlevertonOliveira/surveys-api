import "dotenv/config";
import { env } from "./config/env";
import app from "@/main/config/app";

const PORT = env.port;

app.listen(PORT, () => {
  console.log(`Server running at ${PORT}`);
});
