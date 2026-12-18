import { InvalidParamError, MissingParamError } from "@/presentation/errors";
import { faker } from "@faker-js/faker";
import { describe, expect, test, vi } from "vitest";
import { LoginController } from "./login-controller";
import { badRequest, serverError } from "@/presentation/helpers";
import { EmailValidator } from "@/data/protocols";
import { HttpRequest } from "@/presentation/protocols";

type SutTypes = {
  sut: LoginController;
  emailValidator: EmailValidator;
};

class EmailValidatorStub implements EmailValidator {
  isValid(_email: string): boolean {
    return true;
  }
}

const makeValidHttpRequest = ({
  email = faker.internet.email(),
  password = faker.internet.password(),
}: {
  email?: string;
  password?: string;
} = {}): HttpRequest => ({
  body: { email, password },
});

const makeSut = (): SutTypes => {
  const emailValidator = new EmailValidatorStub();
  const sut = new LoginController({ emailValidator });

  return { sut, emailValidator };
};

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
});
