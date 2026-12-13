import { describe, test } from "vitest";
import request from "supertest";
import express from "express";
import { bodyParser } from "./body-parser";

describe("Body Parser Middleware", () => {
  test("Should parse body as json", async () => {
    const app = express();
    app.use(bodyParser);

    app.post("/test_body_parser", (req, res) => {
      res.send(req.body);
    });

    await request(app)
      .post("/test_body_parser")
      .send({ name: "test_value" })
      .expect({ name: "test_value" });
  });
});
