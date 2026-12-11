import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { MongoClient } from "mongodb";

import { MongoHelper } from "./mongo-helper";

describe("MongoHelper", () => {
  let connectSpy: ReturnType<typeof vi.spyOn>;
  let closeSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    connectSpy = vi
      .spyOn(MongoClient.prototype, "connect")
      .mockResolvedValue({} as MongoClient);

    closeSpy = vi.spyOn(MongoClient.prototype, "close").mockResolvedValue();
  });

  afterEach(async () => {
    await MongoHelper.disconnect();
    vi.restoreAllMocks();
  });

  describe("connect()", () => {
    test("Should call close and throw if a connection attempt fails", async () => {
      connectSpy.mockRejectedValue(new Error("Connection failed"));

      await expect(
        MongoHelper.connect("mongodb://localhost:27017", "test-database"),
      ).rejects.toThrow("Connection failed");

      expect(closeSpy).toHaveBeenCalledOnce();
    });

    test("Should connect to MongoDB", async () => {
      await MongoHelper.connect("mongodb://localhost:27017", "test-database");

      expect(connectSpy).toHaveBeenCalledOnce();
      expect(MongoHelper.getDatabase().databaseName).toBe("test-database");
    });
  });

  describe("disconnect()", () => {
    test("Should close the MongoDB connection", async () => {
      await MongoHelper.connect("mongodb://localhost:27017", "test-database");

      await MongoHelper.disconnect();

      expect(closeSpy).toHaveBeenCalledOnce();
    });

    test("Should not throw if MongoDB is not connected", async () => {
      await expect(MongoHelper.disconnect()).resolves.toBeUndefined();
    });
  });

  describe("getCollection()", () => {
    test("Should throw if MongoDB is not connected", async () => {
      expect(() => MongoHelper.getCollection("")).throws(
        "MongoDB not connected",
      );
    });

    test("Should return a collection when MongoDB is connected", async () => {
      await MongoHelper.connect("mongodb://localhost:27017", "test-database");

      const collection = MongoHelper.getCollection("account");

      expect(collection.collectionName).toBe("account");
    });
  });

  describe("getDatabase()", () => {
    test("Should throw if MongoDB is not connected", async () => {
      expect(() => MongoHelper.getDatabase()).throws("MongoDB not connected");
    });

    test("Should return the connected database when MongoDB is connected", async () => {
      await MongoHelper.connect("mongodb://localhost:27017", "test-database");

      const database = MongoHelper.getDatabase();

      expect(database.databaseName).toBe("test-database");
    });
  });
});
