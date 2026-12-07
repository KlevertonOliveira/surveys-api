import { AddAccountRepository, Encrypter } from "@/data/protocols";
import { mockAccount } from "@/tests/mocks";
import { faker } from "@faker-js/faker";
import { describe, expect, test, vi } from "vitest";
import { DbAddAccount } from "./db-add-account";
import { AddAccountParams } from "@/domain/usecases";
import { AccountModel } from "@/domain/models";

const mockHashedPassword = faker.internet.password();

class EncrypterStub implements Encrypter {
  async encrypt(_value: string): Promise<string> {
    return new Promise((resolve) => resolve(mockHashedPassword));
  }
}

class AddAccountRepositoryStub implements AddAccountRepository {
  async add(_accountData: AddAccountParams): Promise<AccountModel> {
    return { ...mockAccount, password: mockHashedPassword };
  }
}

type SutTypes = {
  sut: DbAddAccount;
  encrypter: Encrypter;
  addAccountRepository: AddAccountRepository;
};

const makeSut = (): SutTypes => {
  const encrypter = new EncrypterStub();
  const addAccountRepository = new AddAccountRepositoryStub();
  const sut = new DbAddAccount({ encrypter, addAccountRepository });

  return {
    sut,
    encrypter,
    addAccountRepository,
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

  test("Should call AddAccountRepository with correct values", async () => {
    const { sut, addAccountRepository } = makeSut();
    const addAccountRepositorySpy = vi.spyOn(addAccountRepository, "add");

    const addAccountParams = {
      name: mockAccount.name,
      email: mockAccount.email,
      password: mockAccount.password,
    };

    await sut.add(addAccountParams);

    expect(addAccountRepositorySpy).toHaveBeenCalledWith({
      ...addAccountParams,
      password: mockHashedPassword,
    });
  });

  test("Should throw if AddAccountRepository throws", async () => {
    const { sut, addAccountRepository } = makeSut();
    vi.spyOn(addAccountRepository, "add").mockRejectedValueOnce(() => {
      throw new Error();
    });

    const promise = sut.add(mockAccount);

    await expect(promise).rejects.toThrow();
  });

  test("Should return an account on success", async () => {
    const { sut } = makeSut();

    const addAccountParams = {
      name: mockAccount.name,
      email: mockAccount.email,
      password: mockAccount.password,
    };

    const accountData = await sut.add(addAccountParams);

    expect(accountData).toEqual({
      ...mockAccount,
      password: mockHashedPassword,
    });
  });
});
