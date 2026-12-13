import request from "supertest";
import makeApp from "@/main/config/app";
import { describe, test } from "vitest";

describe("Content Type Middleware", () => {
  test("Should return default content as json", async () => {
    const app = makeApp();

    app.get("/test_content_type", (_, res) => res.send(""));

    await request(app).get("/test_content_type").expect("content-type", /json/);
  });

  test("Should return a different content-type when explicitly set", async () => {
    const app = makeApp();

    app.get("/test_content_type_xml", (_, res) => {
      res.type("xml");
      res.send("");
    });

    await request(app)
      .get("/test_content_type_xml")
      .expect("content-type", /xml/);
  });
});
