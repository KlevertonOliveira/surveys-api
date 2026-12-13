import { Express, Router } from "express";
import setupSignupRoutes from "@/main/routes/signup/signup-routes";

export default async (app: Express): Promise<void> => {
  const router = Router();
  app.use("/api", router);

  setupSignupRoutes(router);
};
