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

      await MongoHelper.getCollection("accounts").insertOne(accountData);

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

  describe("UpdateAccessToken", () => {
    test("Should update account's accessToken on updateAccessToken success", async () => {
      const sut = makeSut();

      const accountData = {
        name: faker.person.firstName(),
        email: faker.internet.email(),
        password: faker.internet.password(),
      };

      const accountCollection = MongoHelper.getCollection("accounts");

      const fakeAccount = await accountCollection.insertOne(accountData);
      expect(fakeAccount).not.toHaveProperty("accessToken");

      const token = faker.string.alphanumeric();
      await sut.updateAccessToken(fakeAccount.insertedId.toString(), token);

      const account = await accountCollection.findOne({
        _id: fakeAccount.insertedId,
      });

      expect(account).toBeTruthy();
      expect(account).toEqual({
        ...accountData,
        accessToken: token,
      });
    });
  });
});
