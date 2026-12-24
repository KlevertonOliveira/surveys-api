import { describe, expect, test } from "vitest";
import { MongoHelper } from "../../helpers/mongo-helper";
import { faker } from "@faker-js/faker";
import { MongoLogErrorRepository } from "./mongo-log-error-repository";

describe("Mongo Log Repository", () => {
  test("Should create an error log on success", async () => {
    const sut = new MongoLogErrorRepository();
    await sut.logError(faker.word.words());

    const count = await MongoHelper.getCollection("errors").countDocuments();
    expect(count).toBe(1);
  });
});
