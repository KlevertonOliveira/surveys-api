import { beforeEach, describe, expect, test, vi } from "vitest";
import { EmailValidatorAdapter } from "./email-validator-adapter";
import { faker } from "@faker-js/faker";

const { safeParseMock } = vi.hoisted(() => ({
  safeParseMock: vi.fn(),
}));

vi.mock("zod", () => ({
  z: {
    email: vi.fn(() => ({
      safeParse: safeParseMock,
    })),
  },
}));

const makeSut = (): EmailValidatorAdapter => {
  return new EmailValidatorAdapter();
};

describe("EmailValidatorAdapter", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  test("Should return false if validator returns false", () => {
    safeParseMock.mockReturnValue({ success: false });
    const sut = makeSut();

    const result = sut.isValid(faker.internet.email());

    expect(result).toBe(false);
  });

  test("Should return true if validator returns true", () => {
    safeParseMock.mockReturnValue({ success: true });
    const sut = makeSut();

    const result = sut.isValid(faker.internet.email());

    expect(result).toBe(true);
  });

  test("Should call validator with correct email", () => {
    safeParseMock.mockReturnValue({ success: faker.datatype.boolean() });
    const sut = makeSut();
    const email = faker.internet.email();

    sut.isValid(email);

    expect(safeParseMock).toHaveBeenCalledOnce();
    expect(safeParseMock).toHaveBeenCalledWith(email);
  });
});
