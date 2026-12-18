import { MissingParamError } from "@/presentation/errors";
import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";
import { LoginController } from "./login-controller";
import { badRequest } from "@/presentation/helpers";

describe("Login Controller", () => {
  test("Should return 400 if no email is provided", async () => {
    const sut = new LoginController();

    const httpRequest = {
      body: {
        password: faker.internet.password(),
      },
    };

    const httpResponse = await sut.handle(httpRequest);
    expect(httpResponse).toEqual(badRequest(new MissingParamError("email")));
  });

  test("Should return 400 if no password is provided", async () => {
    const sut = new LoginController();

    const httpRequest = {
      body: {
        email: faker.internet.email(),
      },
    };

    const httpResponse = await sut.handle(httpRequest);
    expect(httpResponse).toEqual(badRequest(new MissingParamError("password")));
  });
});
