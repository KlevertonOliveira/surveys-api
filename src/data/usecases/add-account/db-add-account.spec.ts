import { Encrypter } from "@/data/protocols";
import { mockAccount } from "@/tests/mocks";
import { faker } from "@faker-js/faker";
import { describe, expect, test, vi } from "vitest";
import { DbAddAccount } from "./db-add-account";

class EncrypterStub implements Encrypter {
  async encrypt(_value: string): Promise<string> {
    return new Promise((resolve) => resolve(faker.internet.password()));
  }
}

describe("DbAddAccount Usecase", () => {
  test("Should call Encrypter with correct password", async () => {
    const encrypter = new EncrypterStub();
    const encrypterSpy = vi.spyOn(encrypter, "encrypt");

    const sut = new DbAddAccount({ encrypter });

    await sut.add(mockAccount);

    expect(encrypterSpy).toHaveBeenCalledWith(mockAccount.password);
  });
});
