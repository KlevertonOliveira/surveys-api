import { describe, expect, test, vi } from "vitest";
import { AddAccount, AddAccountParams } from "@/domain/usecases";
import { AccountModel } from "@/domain/models";
import { SignUpController } from "@/presentation/controllers";
import { MissingParamError, ServerError } from "@/presentation/errors";
import { Validation } from "@/presentation/validation/protocols";
import { badRequest, ok, serverError } from "@/presentation/helpers";
import { HttpRequest } from "@/presentation/protocols";
import { mockAccount } from "@/tests/mocks";
import { faker } from "@faker-js/faker";

class AddAccountStub implements AddAccount {
  async add(_account: AddAccountParams): Promise<AccountModel> {
    return mockAccount;
  }
}

class ValidationStub implements Validation {
  validate(_input: unknown): Error | null {
    return null;
  }
}

type SutTypes = {
  sut: SignUpController;
  addAccount: AddAccount;
  validation: Validation;
};

const makeSut = (): SutTypes => {
  const addAccount = new AddAccountStub();
  const validation = new ValidationStub();

  const sut = new SignUpController({
    addAccount,
    validation,
  });

  return {
    sut,
    addAccount,
    validation,
  };
};

const makeValidHttpRequest = ({
  name = faker.person.firstName(),
  email = faker.internet.email(),
  password = faker.internet.password(),
  confirmPassword,
}: {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
} = {}): HttpRequest => ({
  body: {
    name,
    email,
    password,
    confirmPassword: confirmPassword ?? password,
  },
});

describe("SignUp Controller", () => {
  test("Should call Validation with correct values", async () => {
    const { sut, validation } = makeSut();

    const validateSpy = vi.spyOn(validation, "validate");

    const httpRequest = makeValidHttpRequest();
    await sut.handle(httpRequest);

    expect(validateSpy).toHaveBeenCalledWith(httpRequest.body);
  });

  test("Should return 400 if Validation returns an error", async () => {
    const { sut, validation } = makeSut();

    const error = new MissingParamError(faker.word.sample());
    vi.spyOn(validation, "validate").mockReturnValue(error);

    const httpResponse = await sut.handle(makeValidHttpRequest());

    expect(httpResponse).toEqual(badRequest(error));
  });

  test("Should call AddAccount with correct values", () => {
    const { sut, addAccount } = makeSut();
    const addAccountSpy = vi.spyOn(addAccount, "add");

    const name = faker.person.firstName();
    const email = faker.internet.email();
    const password = faker.internet.password();

    sut.handle(makeValidHttpRequest({ name, email, password }));

    expect(addAccountSpy).toHaveBeenCalledWith({ name, email, password });
  });

  test("Should return 500 if AddAccount throws", async () => {
    const { sut, addAccount } = makeSut();

    vi.spyOn(addAccount, "add").mockImplementation(() => {
      throw new Error();
    });

    const httpResponse = await sut.handle(makeValidHttpRequest());

    expect(httpResponse).toEqual(serverError(new ServerError()));
  });

  test("Should return 200 if valid data is provided", async () => {
    const { sut } = makeSut();

    const httpResponse = await sut.handle(makeValidHttpRequest(mockAccount));

    expect(httpResponse).toEqual(ok(mockAccount));
  });
});
