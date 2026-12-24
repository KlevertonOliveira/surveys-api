import { faker } from "@faker-js/faker";
import { describe, expect, test, vi } from "vitest";
import { BcryptAdapter } from "./bcrypt-adapter";

const { hashMock, compareMock, mockHashedValue } = vi.hoisted(() => {
  const mockHashedValue = "hashed-value";

  return {
    hashMock: vi.fn().mockResolvedValue(mockHashedValue),
    compareMock: vi.fn(),
    mockHashedValue,
  };
});

vi.mock("bcrypt", () => ({
  default: {
    hash: hashMock,
    compare: compareMock,
  },
}));

const makeSut = (salt = 10): BcryptAdapter => {
  return new BcryptAdapter({ salt });
};

describe("Bcrypt Adapter", () => {
  test("Should call hash with correct values", async () => {
    const salt = 20;
    const sut = makeSut(salt);
    const value = faker.internet.password();

    await sut.hash(value);

    expect(hashMock).toHaveBeenCalledOnce();
    expect(hashMock).toHaveBeenCalledWith(value, salt);
  });

  test("Should return a valid hash on hash success", async () => {
    const sut = makeSut();

    const hash = await sut.hash(faker.internet.password());

    expect(hash).toBe(mockHashedValue);
  });

  test("Should throw if bcrypt throws", async () => {
    const sut = makeSut();
    hashMock.mockRejectedValue(new Error());

    const promise = sut.hash(faker.internet.password());

    await expect(promise).rejects.toThrow();
  });

  test("Should call compare with correct values", async () => {
    const sut = makeSut();

    const value = faker.string.alphanumeric();
    const hash = faker.string.alphanumeric();
    await sut.compare(value, hash);

    expect(compareMock).toHaveBeenCalledOnce();
    expect(compareMock).toHaveBeenCalledWith(value, hash);
  });

  test("Should return true when compare succeeds", async () => {
    const sut = makeSut();
    compareMock.mockResolvedValue(true);

    const result = await sut.compare(
      faker.string.alphanumeric(),
      faker.string.alphanumeric(),
    );

    expect(result).toBeTruthy();
  });

  test("Should return false when compare fails", async () => {
    const sut = makeSut();
    compareMock.mockResolvedValue(false);

    const result = await sut.compare(
      faker.string.alphanumeric(),
      faker.string.alphanumeric(),
    );

    expect(result).toBeFalsy();
  });

  test("Should throw if compare throws", async () => {
    const sut = makeSut();
    compareMock.mockRejectedValue(new Error());

    const promise = sut.compare(
      faker.string.alphanumeric(),
      faker.string.alphanumeric(),
    );

    await expect(promise).rejects.toThrow();
  });
});
