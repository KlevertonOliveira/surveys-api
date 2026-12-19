import { describe, expect, test, vi } from "vitest";
import { SignUpController } from "@/presentation/controllers";
import {
  InvalidParamError,
  MissingParamError,
  ServerError,
} from "@/presentation/errors";
import { EmailValidator } from "@/data/protocols";
import { AddAccount, AddAccountParams } from "@/domain/usecases";
import { AccountModel } from "@/domain/models";
import { mockAccount } from "@/tests/mocks";
import { Validation } from "@/presentation/helpers/validation/protocols";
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

describe("SignUp Controller", () => {
  test("Should return 400 if no name is provided", async () => {
    const { sut } = makeSut();

    const password = faker.internet.password();
    const httpRequest = {
      body: {
        email: faker.internet.email(),
        password,
        confirmPassword: password,
      },
    };

    const httpResponse = await sut.handle(httpRequest);

    expect(httpResponse.statusCode).toBe(400);
    expect(httpResponse.body).toEqual(new MissingParamError("name"));
  });

  test("Should return 400 if no email is provided", async () => {
    const { sut } = makeSut();

    const password = faker.internet.password();
    const httpRequest = {
      body: {
        name: faker.person.firstName(),
        password,
        confirmPassword: password,
      },
    };

    const httpResponse = await sut.handle(httpRequest);

    expect(httpResponse.statusCode).toBe(400);
    expect(httpResponse.body).toEqual(new MissingParamError("email"));
  });

  test("Should return 400 if no password is provided", async () => {
    const { sut } = makeSut();

    const httpRequest = {
      body: {
        name: faker.person.firstName(),
        email: faker.internet.email(),
        confirmPassword: faker.internet.password(),
      },
    };

    const httpResponse = await sut.handle(httpRequest);

    expect(httpResponse.statusCode).toBe(400);
    expect(httpResponse.body).toEqual(new MissingParamError("password"));
  });

  test("Should return 400 if no password confirmation is provided", async () => {
    const { sut } = makeSut();

    const httpRequest = {
      body: {
        name: faker.person.firstName(),
        email: faker.internet.email(),
        password: faker.internet.password(),
      },
    };

    const httpResponse = await sut.handle(httpRequest);

    expect(httpResponse.statusCode).toBe(400);
    expect(httpResponse.body).toEqual(new MissingParamError("confirmPassword"));
  });

  test("Should return 400 if an invalid email is provided", async () => {
    const { sut, emailValidator } = makeSut();
    vi.spyOn(emailValidator, "isValid").mockReturnValue(false);

    const password = faker.internet.password();
    const httpRequest = {
      body: {
        name: faker.person.firstName(),
        email: faker.internet.email(),
        password,
        confirmPassword: password,
      },
    };

    const httpResponse = await sut.handle(httpRequest);

    expect(httpResponse.statusCode).toBe(400);
    expect(httpResponse.body).toEqual(new InvalidParamError("email"));
  });

  test("Should call EmailValidator with correct email", async () => {
    const { sut, emailValidator } = makeSut();
    const emailValidatorSpy = vi.spyOn(emailValidator, "isValid");

    const email = faker.internet.email();
    const password = faker.internet.password();
    const httpRequest = {
      body: {
        name: faker.person.firstName(),
        email,
        password,
        confirmPassword: password,
      },
    };

    await sut.handle(httpRequest);

    expect(emailValidatorSpy).toHaveBeenCalledWith(email);
  });

  test("Should return 500 if EmailValidator throws", async () => {
    const { sut, emailValidator } = makeSut();
    vi.spyOn(emailValidator, "isValid").mockImplementation(() => {
      throw new Error();
    });

    const password = faker.internet.password();
    const httpRequest = {
      body: {
        name: faker.person.firstName(),
        email: faker.internet.email(),
        password,
        confirmPassword: password,
      },
    };

    const httpResponse = await sut.handle(httpRequest);

    expect(httpResponse.statusCode).toBe(500);
    expect(httpResponse.body).toEqual(new ServerError());
  });

  test("Should return 400 if password confirmation fails", async () => {
    const { sut } = makeSut();

    const httpRequest = {
      body: {
        name: faker.person.firstName(),
        email: faker.internet.email(),
        password: "any_password",
        confirmPassword: "invalid_password",
      },
    };

    const httpResponse = await sut.handle(httpRequest);

    expect(httpResponse.statusCode).toBe(400);
    expect(httpResponse.body).toEqual(new InvalidParamError("confirmPassword"));
  });

  test("Should call AddAccount with correct values", () => {
    const { sut, addAccount } = makeSut();
    const addAccountSpy = vi.spyOn(addAccount, "add");

    const name = faker.person.firstName();
    const email = faker.internet.email();
    const password = faker.internet.password();

    const httpRequest = {
      body: { name, email, password, confirmPassword: password },
    };
    sut.handle(httpRequest);

    expect(addAccountSpy).toHaveBeenCalledWith({ name, email, password });
  });

  test("Should return 500 if AddAccount throws", async () => {
    const { sut, addAccount } = makeSut();

    vi.spyOn(addAccount, "add").mockImplementation(() => {
      throw new Error();
    });

    const password = faker.internet.password();
    const httpRequest = {
      body: {
        name: faker.person.firstName(),
        email: faker.internet.email(),
        password,
        confirmPassword: password,
      },
    };

    const httpResponse = await sut.handle(httpRequest);

    expect(httpResponse.statusCode).toBe(500);
    expect(httpResponse.body).toEqual(new ServerError());
  });

  test("Should call Validation with correct values", async () => {
    const { sut, validation } = makeSut();

    const validateSpy = vi.spyOn(validation, "validate");

    const password = faker.internet.password();
    const httpRequest = {
      body: {
        name: faker.person.firstName(),
        email: faker.internet.email(),
        password,
        confirmPassword: password,
      },
    };

    await sut.handle(httpRequest);

    expect(validateSpy).toHaveBeenCalledWith(httpRequest.body);
  });

  test("Should return 400 if Validation returns an error", async () => {
    const { sut, validation } = makeSut();

    const error = new MissingParamError(faker.word.sample());
    vi.spyOn(validation, "validate").mockReturnValue(error);

    const password = faker.internet.password();
    const httpRequest = {
      body: {
        name: faker.person.firstName(),
        email: faker.internet.email(),
        password,
        confirmPassword: password,
      },
    };

    const httpResponse = await sut.handle(httpRequest);

    expect(httpResponse.statusCode).toBe(400);
    expect(httpResponse.body).toEqual(error);
  });

  test("Should return 200 if valid data is provided", async () => {
    const { sut } = makeSut();

    const httpRequest = {
      body: {
        name: mockAccount.name,
        email: mockAccount.email,
        password: mockAccount.password,
        confirmPassword: mockAccount.password,
      },
    };

    const httpResponse = await sut.handle(httpRequest);

    expect(httpResponse.statusCode).toBe(200);
    expect(httpResponse.body).toEqual(mockAccount);
  });
});
