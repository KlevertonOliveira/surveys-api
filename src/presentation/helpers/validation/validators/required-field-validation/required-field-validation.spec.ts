import { describe, expect, test } from "vitest";
import { RequiredFieldValidation } from "./required-field-validation";
import { MissingParamError } from "@/presentation/errors";
import { faker } from "@faker-js/faker";

const makeSut = (field: string) => new RequiredFieldValidation(field);

describe("RequiredFieldValidation", () => {
  test("Should return error message if field is empty", () => {
    const field = faker.word.sample();
    const sut = makeSut(field);
    const error = sut.validate({ [field]: "" });
    expect(error).toEqual(new MissingParamError(field));
  });

  test("Should return falsy if field is not empty", () => {
    const field = faker.word.sample();
    const sut = makeSut(field);
    const error = sut.validate({ [field]: faker.string.sample() });
    expect(error).toBeFalsy();
  });
});
