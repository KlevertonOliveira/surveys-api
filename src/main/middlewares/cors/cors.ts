import cors from "cors";

type Config = {
  origins: string[];
};

export const corsMiddleware = ({ origins }: Config) =>
  cors({
    origin: origins,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  });
