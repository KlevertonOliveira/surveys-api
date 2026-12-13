import express from "express";
import setupMiddlewares from "@/main/config/middlewares";
import setupRoutes from "@/main/config/routes";
import { env } from "@/main/config/env";

type Config = {
  cors: {
    origins: string[];
  };
};

const makeApp = (
  config: Config = {
    cors: { origins: env.corsOrigins },
  },
) => {
  const app = express();

  setupMiddlewares(app, config);
  setupRoutes(app);

  return app;
};

export default makeApp;
