import { describe, test } from "vitest";
import { faker } from "@faker-js/faker";
import { hash } from "bcrypt";
import request from "supertest";

import makeApp from "@/main/config/app";
import { MongoHelper } from "@/infra/db/mongodb/helpers/mongo-helper";

import "@/tests/integration/setup/mongodb-setup";

describe("Login Routes", () => {
  test("Should return 401 on login fail", async () => {
    const app = makeApp();

    await request(app)
      .post("/api/login")
      .send({
        email: faker.internet.email(),
        password: faker.internet.password(),
      })
      .expect(401);
  });

  test("Should return 200 on successful login", async () => {
    const app = makeApp();

    const accountData = {
      name: faker.person.firstName(),
      email: faker.internet.email(),
      password: faker.internet.password(),
    };

    const hashedPassword = await hash(accountData.password, 12);

    await MongoHelper.getCollection("accounts").insertOne({
      ...accountData,
      password: hashedPassword,
    });

    await request(app)
      .post("/api/login")
      .send({
        email: accountData.email,
        password: accountData.password,
      })
      .expect(200);
  });
});
