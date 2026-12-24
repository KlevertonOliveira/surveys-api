import { describe, expect, test } from "vitest";
import { faker } from "@faker-js/faker";
import { MongoAccountRepository } from "./mongo-account-repository";

describe("MongoAccountRepository", () => {
  describe("Add", () => {
    test("Should return an account on add success", async () => {
      const sut = new MongoAccountRepository();

      const accountData = {
        name: faker.person.firstName(),
        email: faker.internet.email(),
        password: faker.internet.password(),
      };

      const account = await sut.add(accountData);

      expect(account).toBeTruthy();
      expect(account.id).toBeTruthy();
      expect(account).toEqual({
        ...accountData,
        id: expect.any(String),
      });
    });
  });
});
