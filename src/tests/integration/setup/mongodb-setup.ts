import { beforeAll, beforeEach, afterAll } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoHelper } from "@/infra/database/mongodb/helpers/mongo-helper";
import { env } from "@/main/config/env";

if (env.nodeEnv !== "test") {
  throw new Error("Integration tests must run with NODE_ENV=test");
}

let mongoServer: MongoMemoryServer;

const clearDatabase = async (): Promise<void> => {
  const collections = await MongoHelper.getDatabase().collections();

  await Promise.all(collections.map((collection) => collection.deleteMany({})));
};

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();

  await MongoHelper.connect(mongoServer.getUri(), env.mongoDatabase);
});

beforeEach(async () => {
  await clearDatabase();
});

afterAll(async () => {
  await MongoHelper.disconnect();
  await mongoServer.stop();
});
