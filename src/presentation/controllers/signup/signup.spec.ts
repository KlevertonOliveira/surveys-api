import { describe, expect, test, vi } from "vitest";
import { SignUpController } from "@/presentation/controllers";
import {
  InvalidParamError,
  MissingParamError,
  ServerError,
} from "@/presentation/errors";
import { faker } from "@faker-js/faker";
import { EmailValidator } from "@/presentation/protocols";

type SutTypes = {
  sut: SignUpController;
  emailValidator: EmailValidator;
};

class EmailValidatorStub implements EmailValidator {
  isValid(_email: string): boolean {
    return true;
  }
}

const makeSut = (): SutTypes => {
  const emailValidatorStub = new EmailValidatorStub();
  const sut = new SignUpController({
    emailValidator: emailValidatorStub,
  });

  return {
    sut,
    emailValidator: emailValidatorStub,
  };
};

describe("SignUp Controller", () => {
  test("Should return 400 if no name is provided", () => {
    const { sut } = makeSut();

    const password = faker.internet.password();
    const httpRequest = {
      body: {
        email: faker.internet.email(),
        password,
        passwordConfirmation: password,
      },
    };

    const httpResponse = sut.handle(httpRequest);

    expect(httpResponse.statusCode).toBe(400);
    expect(httpResponse.body).toEqual(new MissingParamError("name"));
  });

  test("Should return 400 if no email is provided", () => {
    const { sut } = makeSut();

    const password = faker.internet.password();
    const httpRequest = {
      body: {
        name: faker.person.firstName(),
        password,
        passwordConfirmation: password,
      },
    };

    const httpResponse = sut.handle(httpRequest);

    expect(httpResponse.statusCode).toBe(400);
    expect(httpResponse.body).toEqual(new MissingParamError("email"));
  });

  test("Should return 400 if no password is provided", () => {
    const { sut } = makeSut();

    const httpRequest = {
      body: {
        name: faker.person.firstName(),
        email: faker.internet.email(),
        passwordConfirmation: faker.internet.password(),
      },
    };

    const httpResponse = sut.handle(httpRequest);

    expect(httpResponse.statusCode).toBe(400);
    expect(httpResponse.body).toEqual(new MissingParamError("password"));
  });

  test("Should return 400 if no password confirmation is provided", () => {
    const { sut } = makeSut();

    const httpRequest = {
      body: {
        name: faker.person.firstName(),
        email: faker.internet.email(),
        password: faker.internet.password(),
      },
    };

    const httpResponse = sut.handle(httpRequest);

    expect(httpResponse.statusCode).toBe(400);
    expect(httpResponse.body).toEqual(
      new MissingParamError("passwordConfirmation"),
    );
  });

  test("Should return 400 if an invalid email is provided", () => {
    const { sut, emailValidator } = makeSut();
    vi.spyOn(emailValidator, "isValid").mockReturnValue(false);

    const password = faker.internet.password();
    const httpRequest = {
      body: {
        name: faker.person.firstName(),
        email: faker.internet.email(),
        password,
        passwordConfirmation: password,
      },
    };

    const httpResponse = sut.handle(httpRequest);

    expect(httpResponse.statusCode).toBe(400);
    expect(httpResponse.body).toEqual(new InvalidParamError("email"));
  });

  test("Should call EmailValidator with correct email", () => {
    const { sut, emailValidator } = makeSut();
    const emailValidatorSpy = vi.spyOn(emailValidator, "isValid");

    const email = faker.internet.email();
    const password = faker.internet.password();
    const httpRequest = {
      body: {
        name: faker.person.firstName(),
        email,
        password,
        passwordConfirmation: password,
      },
    };

    sut.handle(httpRequest);

    expect(emailValidatorSpy).toHaveBeenCalledWith(email);
  });

  test("Should return 500 if EmailValidator throws", () => {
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
        passwordConfirmation: password,
      },
    };

    const httpResponse = sut.handle(httpRequest);

    expect(httpResponse.statusCode).toBe(500);
    expect(httpResponse.body).toEqual(new ServerError());
  });

  test("Should return 400 if password confirmation fails", () => {
    const { sut } = makeSut();

    const httpRequest = {
      body: {
        name: faker.person.firstName(),
        email: faker.internet.email(),
        password: "any_password",
        passwordConfirmation: "invalid_password",
      },
    };

    const httpResponse = sut.handle(httpRequest);

    expect(httpResponse.statusCode).toBe(400);
    expect(httpResponse.body).toEqual(
      new InvalidParamError("passwordConfirmation"),
    );
  });
});
