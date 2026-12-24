import { Encrypter } from "@/data/protocols";
import { faker } from "@faker-js/faker";
import { describe, test, expect, vi } from "vitest";
import { JWTAdapter } from "./jwt-adapter";

const { signMock } = vi.hoisted(() => ({ signMock: vi.fn() }));

vi.mock("jsonwebtoken", () => ({
  default: {
    sign: signMock,
  },
}));

const makeSut = (secret = faker.string.alphanumeric()): Encrypter => {
  return new JWTAdapter({ secret });
};

describe("JwtAdapter", () => {
  test("Should call sign with correct values", async () => {
    const secret = faker.string.alphanumeric();
    const sut = makeSut(secret);

    const id = faker.string.uuid();

    await sut.encrypt(id);

    expect(signMock).toHaveBeenCalledOnce();
    expect(signMock).toHaveBeenCalledWith({ id }, secret);
  });
});
