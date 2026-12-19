import { describe, expect, test, vi } from "vitest";
import { AddAccount, AddAccountParams } from "@/domain/usecases";
import { AccountModel } from "@/domain/models";
import { EmailValidator } from "@/data/protocols";
import { SignUpController } from "@/presentation/controllers";
import {
  InvalidParamError,
  MissingParamError,
  ServerError,
} from "@/presentation/errors";
import { Validation } from "@/presentation/helpers/validation/protocols";
import { badRequest, ok, serverError } from "@/presentation/helpers";
import { HttpRequest } from "@/presentation/protocols";
import { mockAccount } from "@/tests/mocks";
import { faker } from "@faker-js/faker";

class AddAccountStub implements AddAccount {
  async add(_account: AddAccountParams): Promise<AccountModel> {
    return mockAccount;
  }
}

class EmailValidatorStub implements EmailValidator {
  isValid(_email: string): boolean {
    return true;
  }
}

class ValidationStub implements Validation {
  validate(_input: unknown): Error | null {
    return null;
  }
}

type SutTypes = {
  sut: SignUpController;
  emailValidator: EmailValidator;
  addAccount: AddAccount;
  validation: Validation;
};

const makeSut = (): SutTypes => {
  const emailValidator = new EmailValidatorStub();
  const addAccount = new AddAccountStub();
  const validation = new ValidationStub();

  const sut = new SignUpController({
    emailValidator,
    addAccount,
    validation,
  });

  return {
    sut,
    emailValidator,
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
  test("Should return 400 if an invalid email is provided", async () => {
    const { sut, emailValidator } = makeSut();
    vi.spyOn(emailValidator, "isValid").mockReturnValue(false);

    const httpResponse = await sut.handle(makeValidHttpRequest());

    expect(httpResponse).toEqual(badRequest(new InvalidParamError("email")));
  });

  test("Should call EmailValidator with correct email", async () => {
    const { sut, emailValidator } = makeSut();
    const emailValidatorSpy = vi.spyOn(emailValidator, "isValid");

    const email = faker.internet.email();

    await sut.handle(makeValidHttpRequest({ email }));

    expect(emailValidatorSpy).toHaveBeenCalledWith(email);
  });

  test("Should return 500 if EmailValidator throws", async () => {
    const { sut, emailValidator } = makeSut();
    vi.spyOn(emailValidator, "isValid").mockImplementation(() => {
      throw new Error();
    });

    const httpResponse = await sut.handle(makeValidHttpRequest());

    expect(httpResponse).toEqual(serverError(new ServerError()));
  });

  test("Should return 400 if password confirmation fails", async () => {
    const { sut } = makeSut();

    const httpResponse = await sut.handle(
      makeValidHttpRequest({
        password: "any_password",
        confirmPassword: "invalid_password",
      }),
    );

    expect(httpResponse).toEqual(
      badRequest(new InvalidParamError("confirmPassword")),
    );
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

  test("Should return 200 if valid data is provided", async () => {
    const { sut } = makeSut();

    const httpResponse = await sut.handle(makeValidHttpRequest(mockAccount));

    expect(httpResponse).toEqual(ok(mockAccount));
  });
});
