import { InvalidParamError, MissingParamError } from "@/presentation/errors";
import { faker } from "@faker-js/faker";
import { describe, expect, test, vi } from "vitest";
import { LoginController } from "./login-controller";
import { badRequest } from "@/presentation/helpers";
import { EmailValidator } from "@/data/protocols";

type SutTypes = {
  sut: LoginController;
  emailValidator: EmailValidator;
};

class EmailValidatorStub implements EmailValidator {
  isValid(_email: string): boolean {
    return true;
  }
}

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
    const httpRequest = {
      body: {
        email,
        password: faker.internet.password(),
      },
    };

    await sut.handle(httpRequest);

    expect(isValidSpy).toHaveBeenCalledWith(email);
  });

  test("Should return 400 if an invalid email is provided", async () => {
    const { sut, emailValidator } = makeSut();
    vi.spyOn(emailValidator, "isValid").mockReturnValue(false);

    const httpRequest = {
      body: {
        email: faker.internet.email(),
        password: faker.internet.password(),
      },
    };

    const httpResponse = await sut.handle(httpRequest);

    expect(httpResponse).toEqual(badRequest(new InvalidParamError("email")));
  });
});
