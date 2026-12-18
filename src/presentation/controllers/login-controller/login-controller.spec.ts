import { InvalidParamError, MissingParamError } from "@/presentation/errors";
import { faker } from "@faker-js/faker";
import { describe, expect, test, vi } from "vitest";
import { LoginController } from "./login-controller";
import {
  badRequest,
  ok,
  serverError,
  unauthorized,
} from "@/presentation/helpers";
import { EmailValidator } from "@/data/protocols";
import { HttpRequest } from "@/presentation/protocols";
import { Authentication } from "@/domain/usecases";

class EmailValidatorStub implements EmailValidator {
  isValid(_email: string): boolean {
    return true;
  }
}

class AuthenticationStub implements Authentication {
  async auth(_email: string, _password: string): Promise<string> {
    return faker.string.alphanumeric();
  }
}

type SutTypes = {
  sut: LoginController;
  emailValidator: EmailValidator;
  authentication: AuthenticationStub;
};

const makeSut = (): SutTypes => {
  const emailValidator = new EmailValidatorStub();
  const authentication = new AuthenticationStub();
  const sut = new LoginController({ emailValidator, authentication });

  return { sut, emailValidator, authentication };
};

const makeValidHttpRequest = ({
  email = faker.internet.email(),
  password = faker.internet.password(),
}: {
  email?: string;
  password?: string;
} = {}): HttpRequest => ({
  body: { email, password },
});

describe("Login Controller", () => {
  test("Should return 400 if no email is provided", async () => {
    const { sut } = makeSut();

    const httpRequest = {
      body: {
        password: faker.internet.password(),
      },
    };

    const httpResponse = await sut.handle(httpRequest);
    expect(httpResponse).toEqual(badRequest(new MissingParamError("email")));
  });

  test("Should return 400 if no password is provided", async () => {
    const { sut } = makeSut();

    const httpRequest = {
      body: {
        email: faker.internet.email(),
      },
    };

    const httpResponse = await sut.handle(httpRequest);
    expect(httpResponse).toEqual(badRequest(new MissingParamError("password")));
  });

  test("Should call EmailValidator with correct email", async () => {
    const { sut, emailValidator } = makeSut();
    const isValidSpy = vi.spyOn(emailValidator, "isValid");

    const email = faker.internet.email();
    await sut.handle(makeValidHttpRequest({ email }));

    expect(isValidSpy).toHaveBeenCalledWith(email);
  });

  test("Should return 400 if an invalid email is provided", async () => {
    const { sut, emailValidator } = makeSut();
    vi.spyOn(emailValidator, "isValid").mockReturnValue(false);

    const httpResponse = await sut.handle(makeValidHttpRequest());

    expect(httpResponse).toEqual(badRequest(new InvalidParamError("email")));
  });

  test("Should return 500 if EmailValidator throws", async () => {
    const { sut, emailValidator } = makeSut();
    vi.spyOn(emailValidator, "isValid").mockImplementationOnce(() => {
      throw new Error();
    });

    const httpResponse = await sut.handle(makeValidHttpRequest());

    expect(httpResponse).toEqual(serverError(new Error()));
  });

  test("Should call Authentication with correct values", async () => {
    const { sut, authentication } = makeSut();
    const authSpy = vi.spyOn(authentication, "auth");

    const email = faker.internet.email();
    const password = faker.internet.password();

    await sut.handle(makeValidHttpRequest({ email, password }));

    expect(authSpy).toHaveBeenCalledWith(email, password);
  });

  test("Should return 401 if invalid credentials are provided", async () => {
    const { sut, authentication } = makeSut();
    vi.spyOn(authentication, "auth").mockResolvedValue("");

    const httpResponse = await sut.handle(makeValidHttpRequest());

    expect(httpResponse).toEqual(unauthorized());
  });

  test("Should return 500 if Authentication throws", async () => {
    const { sut, authentication } = makeSut();
    vi.spyOn(authentication, "auth").mockImplementation(() => {
      throw new Error();
    });

    const httpResponse = await sut.handle(makeValidHttpRequest());

    expect(httpResponse).toEqual(serverError(new Error()));
  });

  test("Should return 200 if valid credentials are provided", async () => {
    const { sut, authentication } = makeSut();

    const accessToken = faker.string.alphanumeric();
    vi.spyOn(authentication, "auth").mockResolvedValue(accessToken);

    const httpResponse = await sut.handle(makeValidHttpRequest());

    expect(httpResponse).toEqual(ok({ accessToken }));
  });
});
