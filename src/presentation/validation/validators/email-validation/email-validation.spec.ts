import { describe, test, expect, vi } from "vitest";
import { EmailValidator } from "@/data/protocols";
import { EmailValidation } from "@/presentation/validation/validators";
import { InvalidParamError } from "@/presentation/errors";
import { EmailValidatorStub } from "@/tests/stubs";
import { faker } from "@faker-js/faker";

type SutTypes = {
  sut: EmailValidation;
  validator: EmailValidator;
};

const makeSut = (): SutTypes => {
  const validator = new EmailValidatorStub();
  const sut = new EmailValidation({ emailValidator: validator });

  return {
    sut,
    validator,
  };
};

describe("EmailValidation", () => {
  test("Should call EmailValidator with correct email", () => {
    const { sut, validator } = makeSut();
    const isValidSpy = vi.spyOn(validator, "isValid");

    const email = faker.internet.email();
    sut.validate({ email });

    expect(isValidSpy).toHaveBeenCalledWith(email);
  });

  test("Should call return an error if EmailValidator returns false", () => {
    const { sut, validator } = makeSut();
    vi.spyOn(validator, "isValid").mockReturnValue(false);

    const error = sut.validate({ email: faker.internet.email() });

    expect(error).toEqual(new InvalidParamError("email"));
  });

  test("Should throw if EmailValidator throws", () => {
    const { sut, validator } = makeSut();
    vi.spyOn(validator, "isValid").mockImplementation(() => {
      throw new Error();
    });

    expect(sut.validate).toThrow();
  });

  test("Should return null if validation succeeds", () => {
    const { sut, validator } = makeSut();
    vi.spyOn(validator, "isValid").mockReturnValue(true);

    const result = sut.validate({ email: faker.internet.email() });

    expect(result).toBeNull();
  });
});
