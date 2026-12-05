import { describe, expect, test } from "vitest";
import { faker } from "@faker-js/faker";
import { SignUpController } from "./signup";
import { MissingParamError } from "@/presentation/errors";

describe("SignUp Controller", () => {
  test("Should return 400 if no name is provided", () => {
    const sut = new SignUpController();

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
    const sut = new SignUpController();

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
    const sut = new SignUpController();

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
    const sut = new SignUpController();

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
});
