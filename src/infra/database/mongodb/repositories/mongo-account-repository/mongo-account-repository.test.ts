import { describe, expect, test } from "vitest";
import { faker } from "@faker-js/faker";
import { MongoAccountRepository } from "./mongo-account-repository";
import { MongoHelper } from "../../helpers/mongo-helper";

const makeSut = (): MongoAccountRepository => new MongoAccountRepository();

describe("MongoAccountRepository", () => {
  describe("Add", () => {
    test("Should return an account on add success", async () => {
      const sut = makeSut();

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

  describe("Load", () => {
    test("Should return an account on load success", async () => {
      const sut = makeSut();

      const accountData = {
        name: faker.person.firstName(),
        email: faker.internet.email(),
        password: faker.internet.password(),
      };

      MongoHelper.getCollection("accounts").insertOne(accountData);

      const account = await sut.load(accountData.email);

      expect(account).toBeTruthy();
      expect(account!.id).toBeTruthy();
      expect(account).toEqual({
        ...accountData,
        id: expect.any(String),
      });
    });

    test("Should return null on load fail", async () => {
      const sut = makeSut();

      const account = await sut.load(faker.internet.email());

      expect(account).toBeNull();
    });
  });
});
