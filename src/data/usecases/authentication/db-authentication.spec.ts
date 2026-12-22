import { LoadAccountByEmailRepository } from "@/data/protocols/db/load-account-by-email-repository";
import { AccountModel } from "@/domain/models";
import { mockAccount } from "@/tests/mocks";
import { describe, test, expect, vi } from "vitest";
import { DbAuthentication } from "./db-authentication";

class LoadAccountByEmailRepositoryStub implements LoadAccountByEmailRepository {
  async load(_mail: string): Promise<AccountModel> {
    return mockAccount;
  }
}

type SutTypes = {
  sut: DbAuthentication;
  loadAccountByEmailRepository: LoadAccountByEmailRepository;
};

const makeSut = (): SutTypes => {
  const loadAccountByEmailRepository = new LoadAccountByEmailRepositoryStub();
  const sut = new DbAuthentication({ loadAccountByEmailRepository });

  return {
    sut,
    loadAccountByEmailRepository,
  };
};

describe("DbAuthentication UseCase", () => {
  test("Should call LoadAccountByEmailRepository with correct email", async () => {
    const { sut, loadAccountByEmailRepository } = makeSut();
    const loadSpy = vi.spyOn(loadAccountByEmailRepository, "load");

    await sut.auth(mockAccount);

    expect(loadSpy).toHaveBeenCalledOnce();
    expect(loadSpy).toHaveBeenCalledWith(mockAccount.email);
  });

  test("Should throw if LoadAccountByEmailRepository throws", async () => {
    const { sut, loadAccountByEmailRepository } = makeSut();
    vi.spyOn(loadAccountByEmailRepository, "load").mockRejectedValue(() => {
      throw new Error();
    });

    const promise = sut.auth(mockAccount);

    await expect(promise).rejects.toThrow();
  });

  test("Should return null if LoadAccountByEmailRepository returns null", async () => {
    const { sut, loadAccountByEmailRepository } = makeSut();
    vi.spyOn(loadAccountByEmailRepository, "load").mockResolvedValue(null);

    const accessToken = await sut.auth(mockAccount);

    expect(accessToken).toBeNull();
  });
});
