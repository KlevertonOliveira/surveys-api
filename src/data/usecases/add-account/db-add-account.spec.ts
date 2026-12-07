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

type SutTypes = {
  sut: DbAddAccount;
  encrypter: Encrypter;
};

const makeSut = (): SutTypes => {
  const encrypter = new EncrypterStub();
  const sut = new DbAddAccount({ encrypter });

  return {
    sut,
    encrypter,
  };
};

describe("DbAddAccount Usecase", () => {
  test("Should call Encrypter with correct password", async () => {
    const { sut, encrypter } = makeSut();
    const encrypterSpy = vi.spyOn(encrypter, "encrypt");

    await sut.add(mockAccount);

    expect(encrypterSpy).toHaveBeenCalledWith(mockAccount.password);
  });

  test("Should throw if Encrypter throws", async () => {
    const { sut, encrypter } = makeSut();
    vi.spyOn(encrypter, "encrypt").mockRejectedValueOnce(() => {
      throw new Error();
    });

    const promise = sut.add(mockAccount);

    await expect(promise).rejects.toThrow();
  });
});
