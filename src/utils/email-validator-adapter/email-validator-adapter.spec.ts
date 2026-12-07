import { describe, expect, test } from "vitest";
import { EmailValidatorAdapter } from "./email-validator-adapter";
import { faker } from "@faker-js/faker";

describe("EmailValidatorAdapter", () => {
  test("Should return false if validator returns false", () => {
    const sut = new EmailValidatorAdapter();
    const result = sut.isValid(faker.internet.email());
    expect(result).toBe(false);
  });
});
