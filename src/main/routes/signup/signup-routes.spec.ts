import { describe, test } from "vitest";
import request from "supertest";
import makeApp from "@/main/config/app";
import { faker } from "@faker-js/faker";
import "@/tests/integration/setup/mongodb-setup";

describe("Signup Routes", () => {
  test("Should return an account on success", async () => {
    const app = makeApp();

    const password = faker.internet.password();

    await request(app)
      .post("/api/signup")
      .send({
        name: faker.person.fullName(),
        email: faker.internet.email(),
        password,
        passwordConfirmation: password,
      })
      .expect(200);
  });
});
