import { Express, Router } from "express";
import { setupSignupRoutes, setupLoginRoutes } from "@/main/routes";

export default async (app: Express): Promise<void> => {
  const router = Router();
  app.use("/api", router);

  setupSignupRoutes(router);
  setupLoginRoutes(router);
};
