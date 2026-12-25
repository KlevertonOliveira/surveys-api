import { describe, test, expect, vi } from "vitest";
import { AuthenticationModel } from "@/domain/usecases";
import { DbAuthentication } from "@/data/usecases/";
import {
  Encrypter,
  HashComparer,
  LoadAccountByEmailRepository,
  UpdateAccessTokenRepository,
} from "@/data/protocols";
import { mockAccount } from "@/tests/mocks";
import {
  EncrypterStub,
  HashComparerStub,
  LoadAccountByEmailRepositoryStub,
  UpdateAccessTokenRepositoryStub,
} from "@/tests/stubs";
import { faker } from "@faker-js/faker";

type SutTypes = {
  sut: DbAuthentication;
  loadAccountByEmailRepository: LoadAccountByEmailRepository;
  hashComparer: HashComparer;
  encrypter: Encrypter;
  updateAccessTokenRepository: UpdateAccessTokenRepository;
};

const makeSut = (): SutTypes => {
  const loadAccountByEmailRepository = new LoadAccountByEmailRepositoryStub(
    mockAccountData,
  );
  const hashComparer = new HashComparerStub(true);
  const encrypter = new EncrypterStub(mockAccessToken);
  const updateAccessTokenRepository = new UpdateAccessTokenRepositoryStub();

  const sut = new DbAuthentication({
    loadAccountByEmailRepository,
    hashComparer,
    encrypter,
    updateAccessTokenRepository,
  });

  return {
    sut,
    loadAccountByEmailRepository,
    hashComparer,
    encrypter,
    updateAccessTokenRepository,
  };
};

const makeFakeAuthentication = (): AuthenticationModel => ({
  email: faker.internet.email(),
  password: faker.internet.password(),
});

const mockAccountId = faker.string.uuid();

const mockHashedPassword = faker.internet.password();

const mockAccountData = {
  ...mockAccount,
  id: mockAccountId,
  password: mockHashedPassword,
};

const mockAccessToken = faker.string.alphanumeric();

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
    const { sut, hashComparer } = makeSut();

    const compareSpy = vi.spyOn(hashComparer, "compare");
    const authData = makeFakeAuthentication();

    await sut.auth(authData);

    expect(compareSpy).toHaveBeenCalledWith(
      authData.password,
      mockHashedPassword,
    );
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

  test("Should call Encrypter with correct id", async () => {
    const { sut, encrypter } = makeSut();

    const generateSpy = vi.spyOn(encrypter, "encrypt");

    await sut.auth(makeFakeAuthentication());

    expect(generateSpy).toHaveBeenCalledWith(mockAccountId);
  });

  test("Should throw if Encrypter throws", async () => {
    const { sut, encrypter } = makeSut();

    vi.spyOn(encrypter, "encrypt").mockRejectedValue(new Error());

    const promise = sut.auth(makeFakeAuthentication());

    await expect(promise).rejects.toThrow();
  });

  test("Should return a token on auth success", async () => {
    const { sut } = makeSut();

    const accessToken = await sut.auth(makeFakeAuthentication());

    expect(accessToken).toEqual(mockAccessToken);
  });

  test("Should call UpdateAccessTokenRepository with correct values", async () => {
    const { sut, updateAccessTokenRepository } = makeSut();
    const updateSpy = vi.spyOn(
      updateAccessTokenRepository,
      "updateAccessToken",
    );

    const accessToken = await sut.auth(makeFakeAuthentication());

    expect(updateSpy).toHaveBeenCalledWith(mockAccountId, accessToken);
  });

  test("Should throw if UpdateAccessTokenRepository throws", async () => {
    const { sut, updateAccessTokenRepository } = makeSut();
    vi.spyOn(
      updateAccessTokenRepository,
      "updateAccessToken",
    ).mockRejectedValue(new Error());

    const promise = sut.auth(makeFakeAuthentication());

    await expect(promise).rejects.toThrow();
  });
});
