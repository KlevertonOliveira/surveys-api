import { Express } from "express";
import { bodyParser, corsMiddleware } from "@/main/middlewares";

type Config = {
  cors: {
    origins: string[];
  };
};

export default (app: Express, config: Config): void => {
  app.use(bodyParser);
  app.use(
    corsMiddleware({
      origins: config.cors.origins,
    }),
  );
};
