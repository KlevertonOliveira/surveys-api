import { describe, expect, test, vi } from "vitest";
import { AddAccount } from "@/domain/usecases";
import { SignUpController } from "@/presentation/controllers";
import { HttpRequest } from "@/presentation/protocols";
import { MissingParamError, ServerError } from "@/presentation/errors";
import { badRequest, ok, serverError } from "@/presentation/helpers";
import { Validation } from "@/presentation/validation/protocols";
import { mockAccount } from "@/tests/mocks";
import { AddAccountStub, ValidationStub } from "@/tests/stubs";
import { faker } from "@faker-js/faker";

type SutTypes = {
  sut: SignUpController;
  addAccount: AddAccount;
  validation: Validation;
};

const makeSut = (): SutTypes => {
  const addAccount = new AddAccountStub(mockAccount);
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
