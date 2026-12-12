import "dotenv/config";

import { env } from "@/main/config/env";
import makeApp from "@/main/config/app";

const app = makeApp();

app.listen(env.port, () => {
  console.log(`Server running on port ${env.port}`);
});
