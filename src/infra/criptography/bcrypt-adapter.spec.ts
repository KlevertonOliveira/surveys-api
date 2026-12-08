import { faker } from "@faker-js/faker";
import { describe, expect, test, vi } from "vitest";
import { BcryptAdapter } from "./bcrypt-adapter";

const { hashMock, mockHashedValue } = vi.hoisted(() => {
  const mockHashedValue = "hashed-value";

  return {
    hashMock: vi.fn().mockResolvedValue(mockHashedValue),
    mockHashedValue,
  };
});

vi.mock("bcrypt", () => ({
  default: {
    hash: hashMock,
  },
}));

describe("Bcrypt Adapter", () => {
  test("Should call bcrypt with correct values", async () => {
    const salt = 10;
    const sut = new BcryptAdapter(salt);

    const value = faker.internet.password();
    await sut.encrypt(value);

    expect(hashMock).toHaveBeenCalledOnce();
    expect(hashMock).toHaveBeenCalledWith(value, salt);
  });

  test("Should return a hash on success", async () => {
    const sut = new BcryptAdapter(10);

    const value = faker.internet.password();
    const hash = await sut.encrypt(value);

    expect(hash).toBe(mockHashedValue);
  });
});
