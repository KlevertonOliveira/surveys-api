import { MongoHelper } from "@/infra/database/mongodb/helpers/mongo-helper";
import { env } from "@/main/config/env";

export const setupDatabase = async (): Promise<void> => {
  if (!env.mongoUrl) {
    throw new Error("MONGO_URL is not configured");
  }

  await MongoHelper.connect(env.mongoUrl, env.mongoDatabase);
};
