import { describe, test } from "vitest";
import request from "supertest";
import makeApp from "@/main/config/app";
import { faker } from "@faker-js/faker";
import "@/tests/integration/setup/mongodb-setup";
import { MongoHelper } from "@/infra/db/mongodb/helpers/mongo-helper";

describe("Signup Routes", () => {
  test("Should return 403 if signup fails (email already in use)", async () => {
    const app = makeApp();

    const email = faker.internet.email();
    const password = faker.internet.password();

    const accountData = {
      name: faker.person.firstName(),
      email,
      password,
      confirmPassword: password,
    };

    await MongoHelper.getCollection("accounts").insertOne(accountData);

    await request(app).post("/api/signup").send(accountData).expect(403);
  });

  test("Should return an account on success (200)", async () => {
    const app = makeApp();

    const password = faker.internet.password();

    await request(app)
      .post("/api/signup")
      .send({
        name: faker.person.fullName(),
        email: faker.internet.email(),
        password,
        confirmPassword: password,
      })
      .expect(200);
  });
});
