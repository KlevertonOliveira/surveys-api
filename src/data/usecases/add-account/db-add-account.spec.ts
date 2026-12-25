import { describe, expect, test, vi } from "vitest";
import { DbAddAccount } from "@/data/usecases";
import {
  AddAccountRepository,
  Hasher,
  LoadAccountByEmailRepository,
} from "@/data/protocols";
import { mockAccount } from "@/tests/mocks";
import {
  AddAccountRepositoryStub,
  HasherStub,
  LoadAccountByEmailRepositoryStub,
} from "@/tests/stubs";
import { faker } from "@faker-js/faker";

const mockHashedPassword = faker.internet.password();

type SutTypes = {
  sut: DbAddAccount;
  hasher: Hasher;
  addAccountRepository: AddAccountRepository;
  loadAccountByEmailRepository: LoadAccountByEmailRepository;
};

const makeSut = (): SutTypes => {
  const loadAccountByEmailRepository = new LoadAccountByEmailRepositoryStub();

  const hasher = new HasherStub(mockHashedPassword);

  const addAccountRepository = new AddAccountRepositoryStub({
    ...mockAccount,
    password: mockHashedPassword,
  });

  const sut = new DbAddAccount({
    loadAccountByEmailRepository,
    hasher,
    addAccountRepository,
  });

  return {
    sut,
    hasher,
    addAccountRepository,
    loadAccountByEmailRepository,
  };
};

describe("DbAddAccount Usecase", () => {
  test("Should call LoadAccountByEmailRepository with correct email", async () => {
    const { sut, loadAccountByEmailRepository } = makeSut();
    const loadSpy = vi.spyOn(loadAccountByEmailRepository, "load");

    await sut.add(mockAccount);

    expect(loadSpy).toHaveBeenCalledWith(mockAccount.email);
  });

  test("Should return null if LoadAccountByEmailRepository returns an account", async () => {
    const { sut, loadAccountByEmailRepository } = makeSut();
    vi.spyOn(loadAccountByEmailRepository, "load").mockResolvedValue(
      mockAccount,
    );

    const account = await sut.add(mockAccount);

    expect(account).toBeNull();
  });

  test("Should call Hasher with correct password", async () => {
    const { sut, hasher } = makeSut();
    const HasherSpy = vi.spyOn(hasher, "hash");

    await sut.add(mockAccount);

    expect(HasherSpy).toHaveBeenCalledWith(mockAccount.password);
  });

  test("Should throw if Hasher throws", async () => {
    const { sut, hasher } = makeSut();
    vi.spyOn(hasher, "hash").mockRejectedValueOnce(() => {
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
