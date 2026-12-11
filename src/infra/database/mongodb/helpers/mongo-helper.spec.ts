import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MongoClient } from "mongodb";

import { MongoHelper } from "./mongo-helper";

describe("MongoHelper", () => {
  let connectSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    connectSpy = vi
      .spyOn(MongoClient.prototype, "connect")
      .mockResolvedValue({} as MongoClient);
  });

  afterEach(async () => {
    await MongoHelper.disconnect();
    vi.restoreAllMocks();
  });

  describe("connect()", () => {
    it("should connect to MongoDB", async () => {
      await MongoHelper.connect("mongodb://localhost:27017", "test-database");

      expect(connectSpy).toHaveBeenCalledOnce();
      expect(MongoHelper.getDatabase().databaseName).toBe("test-database");
    });
  });
});
