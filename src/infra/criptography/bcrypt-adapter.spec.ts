import { faker } from "@faker-js/faker";
import { describe, expect, test, vi } from "vitest";
import { BcryptAdapter } from "./bcrypt-adapter";

const { hashMock } = vi.hoisted(() => ({
  hashMock: vi.fn(),
}));

vi.mock("bcrypt", () => ({
  default: {
    hash: hashMock,
  },
}));

describe("Bcrypt Adapter", () => {
  test("Should call bcrypt with correct values", () => {
    const salt = 10;
    const sut = new BcryptAdapter(salt);

    const value = faker.internet.password();
    sut.encrypt(value);

    expect(hashMock).toHaveBeenCalledOnce();
    expect(hashMock).toHaveBeenCalledWith(value, salt);
  });
});
