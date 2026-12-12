import makeApp from "@/main/config/app";
import request from "supertest";
import { describe, expect, test } from "vitest";

describe("CORS Middleware", () => {
  test("Should include CORS headers for authorized origins", async () => {
    const origin = "http://localhost:3000";

    const app = makeApp({
      cors: { origins: [origin] },
    });

    app.post("/test_cors", (_req, res) => res.send());

    await request(app)
      .post("/test_cors")
      .set("Origin", origin)
      .expect("access-control-allow-origin", origin);
  });

  test("Should not include CORS headers for unauthorized origins", async () => {
    const app = makeApp({
      cors: { origins: ["http://localhost:3000"] },
    });

    app.post("/test_cors", (_req, res) => res.send());

    const response = await request(app)
      .post("/test_cors")
      .set("Origin", "http://another-domain.com")
      .expect(200);

    expect(response.headers["access-control-allow-origin"]).toBeUndefined();
  });
});
