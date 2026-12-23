import { LoadAccountByEmailRepository } from "@/data/protocols/db/load-account-by-email-repository";
import { AccountModel } from "@/domain/models";
import { mockAccount } from "@/tests/mocks";
import { describe, test, expect, vi } from "vitest";
import { DbAuthentication } from "./db-authentication";
import { HashComparer } from "@/data/protocols/cryptography/hash-comparer";
import { faker } from "@faker-js/faker";
import { AuthenticationModel } from "@/domain/usecases";
import { TokenGenerator } from "@/data/protocols/cryptography/token-generator";

class LoadAccountByEmailRepositoryStub implements LoadAccountByEmailRepository {
  async load(_mail: string): Promise<AccountModel> {
    return mockAccount;
  }
}

class HashComparerStub implements HashComparer {
  async compare(_value: string, _hash: string): Promise<boolean> {
    return true;
  }
}

class TokenGeneratorStub implements TokenGenerator {
  async generate(_id: string): Promise<string> {
    return faker.string.alphanumeric();
  }
}

type SutTypes = {
  sut: DbAuthentication;
  loadAccountByEmailRepository: LoadAccountByEmailRepository;
  hashComparer: HashComparer;
  tokenGenerator: TokenGenerator;
};

const makeSut = (): SutTypes => {
  const loadAccountByEmailRepository = new LoadAccountByEmailRepositoryStub();
  const hashComparer = new HashComparerStub();
  const tokenGenerator = new TokenGeneratorStub();
  const sut = new DbAuthentication({
    loadAccountByEmailRepository,
    hashComparer,
    tokenGenerator,
  });

  return {
    sut,
    loadAccountByEmailRepository,
    hashComparer,
    tokenGenerator,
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

  test("Should call TokenGenerator with correct id", async () => {
    const { sut, loadAccountByEmailRepository, tokenGenerator } = makeSut();

    const id = faker.string.uuid();
    vi.spyOn(loadAccountByEmailRepository, "load").mockResolvedValue({
      ...mockAccount,
      id,
    });

    const generateSpy = vi.spyOn(tokenGenerator, "generate");

    await sut.auth(makeFakeAuthentication());

    expect(generateSpy).toHaveBeenCalledWith(id);
  });

  test("Should throw if TokenGenerator throws", async () => {
    const { sut, tokenGenerator } = makeSut();

    vi.spyOn(tokenGenerator, "generate").mockRejectedValue(new Error());

    const promise = sut.auth(makeFakeAuthentication());

    await expect(promise).rejects.toThrow();
  });

  test("Should return a token on auth success", async () => {
    const { sut, tokenGenerator } = makeSut();
    const token = faker.string.alphanumeric();

    vi.spyOn(tokenGenerator, "generate").mockResolvedValue(token);

    const accessToken = await sut.auth(makeFakeAuthentication());

    expect(accessToken).toEqual(token);
  });
});
