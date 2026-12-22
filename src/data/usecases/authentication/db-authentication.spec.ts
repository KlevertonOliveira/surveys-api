import { LoadAccountByEmailRepository } from "@/data/protocols/db/load-account-by-email-repository";
import { AccountModel } from "@/domain/models";
import { mockAccount } from "@/tests/mocks";
import { describe, test, expect, vi } from "vitest";
import { DbAuthentication } from "./db-authentication";
import { HashComparer } from "@/data/protocols/cryptography/hash-comparer";
import { faker } from "@faker-js/faker";
import { AuthenticationModel } from "@/domain/usecases";

class LoadAccountByEmailRepositoryStub implements LoadAccountByEmailRepository {
  async load(_mail: string): Promise<AccountModel> {
    return mockAccount;
  }
}

class HashComparerStub implements HashComparer {
  compare(_value: string, _hash: string): Promise<boolean> {
    return Promise.resolve(true);
  }
}

type SutTypes = {
  sut: DbAuthentication;
  loadAccountByEmailRepository: LoadAccountByEmailRepository;
  hashComparer: HashComparer;
};

const makeSut = (): SutTypes => {
  const loadAccountByEmailRepository = new LoadAccountByEmailRepositoryStub();
  const hashComparer = new HashComparerStub();
  const sut = new DbAuthentication({
    loadAccountByEmailRepository,
    hashComparer,
  });

  return {
    sut,
    loadAccountByEmailRepository,
    hashComparer,
  };
};

const makeFakeAuthentication = (): AuthenticationModel => ({
  email: faker.internet.email(),
  password: faker.internet.password(),
});

describe("DbAuthentication UseCase", () => {
  test("Should call LoadAccountByEmailRepository with correct email", async () => {
    const { sut, loadAccountByEmailRepository } = makeSut();
    const loadSpy = vi.spyOn(loadAccountByEmailRepository, "load");

    const authData = makeFakeAuthentication();
    await sut.auth(authData);

    expect(loadSpy).toHaveBeenCalledOnce();
    expect(loadSpy).toHaveBeenCalledWith(authData.email);
  });

  test("Should throw if LoadAccountByEmailRepository throws", async () => {
    const { sut, loadAccountByEmailRepository } = makeSut();
    vi.spyOn(loadAccountByEmailRepository, "load").mockRejectedValue(() => {
      throw new Error();
    });

    const promise = sut.auth(makeFakeAuthentication());

    await expect(promise).rejects.toThrow();
  });

  test("Should return null if LoadAccountByEmailRepository returns null", async () => {
    const { sut, loadAccountByEmailRepository } = makeSut();
    vi.spyOn(loadAccountByEmailRepository, "load").mockResolvedValue(null);

    const accessToken = await sut.auth(makeFakeAuthentication());

    expect(accessToken).toBeNull();
  });

  test("Should call HashComparer with correct values", async () => {
    const { sut, loadAccountByEmailRepository, hashComparer } = makeSut();

    const hashedPassword = faker.internet.password();
    vi.spyOn(loadAccountByEmailRepository, "load").mockResolvedValue({
      ...mockAccount,
      password: hashedPassword,
    });

    const compareSpy = vi.spyOn(hashComparer, "compare");

    const authData = makeFakeAuthentication();

    await sut.auth(authData);

    expect(compareSpy).toHaveBeenCalledWith(authData.password, hashedPassword);
  });

  test("Should call HashComparer with correct values", async () => {
    const { sut, hashComparer } = makeSut();

    vi.spyOn(hashComparer, "compare").mockRejectedValue(new Error());

    const promise = sut.auth(makeFakeAuthentication());

    await expect(promise).rejects.toThrow();
  });

  test("Should return null if HashComparer returns false", async () => {
    const { sut, hashComparer } = makeSut();

    vi.spyOn(hashComparer, "compare").mockResolvedValue(false);

    const accessToken = await sut.auth(makeFakeAuthentication());

    expect(accessToken).toBeNull();
  });
});
