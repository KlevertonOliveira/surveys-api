import { faker } from "@faker-js/faker";
import { describe, expect, test, vi } from "vitest";
import { LoginController } from "./login-controller";
import {
  badRequest,
  ok,
  serverError,
  unauthorized,
} from "@/presentation/helpers";
import { HttpRequest } from "@/presentation/protocols";
import { Authentication, AuthenticationModel } from "@/domain/usecases";
import { Validation } from "@/presentation/validation/protocols";

class AuthenticationStub implements Authentication {
  async auth(_params: AuthenticationModel): Promise<string> {
    return faker.string.alphanumeric();
  }
}

class ValidationStub implements Validation {
  validate(_input: Record<string, unknown>): Error | null {
    return null;
  }
}

type SutTypes = {
  sut: LoginController;
  authentication: Authentication;
  validation: Validation;
};

const makeSut = (): SutTypes => {
  const validation = new ValidationStub();
  const authentication = new AuthenticationStub();
  const sut = new LoginController({ validation, authentication });

  return { sut, authentication, validation };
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
  test("Should call Validation with correct values", async () => {
    const { sut, validation } = makeSut();
    const validationSpy = vi.spyOn(validation, "validate");

    const httpRequest = makeValidHttpRequest();
    await sut.handle(httpRequest);

    expect(validationSpy).toHaveBeenCalledWith(httpRequest.body);
  });

  test("Should return 400 if Validation returns an error", async () => {
    const { sut, validation } = makeSut();

    const error = new Error(faker.word.sample());
    vi.spyOn(validation, "validate").mockReturnValue(error);

    const httpResponse = await sut.handle(makeValidHttpRequest());

    expect(httpResponse).toEqual(badRequest(error));
  });

  test("Should call Authentication with correct values", async () => {
    const { sut, authentication } = makeSut();
    const authSpy = vi.spyOn(authentication, "auth");

    const email = faker.internet.email();
    const password = faker.internet.password();

    await sut.handle(makeValidHttpRequest({ email, password }));

    expect(authSpy).toHaveBeenCalledWith({ email, password });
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
