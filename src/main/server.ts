import "dotenv/config";

import { env } from "@/main/config/env";

const startServer = async () => {
  try {
    const { setupDatabase } = await import("@/main/config/database");
    const { default: makeApp } = await import("@/main/config/app");

    await setupDatabase();

    const app = makeApp();

    app.listen(env.port, () => {
      console.log(`Server running on port ${env.port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
