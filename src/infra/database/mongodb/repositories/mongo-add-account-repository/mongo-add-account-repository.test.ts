import { describe, expect, test } from "vitest";
import { faker } from "@faker-js/faker";
import { MongoAddAccountRepository } from "./mongo-add-account-repository";

describe("MongoAddAccountRepository", () => {
  test("Should return an account on success", async () => {
    const sut = new MongoAddAccountRepository();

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
