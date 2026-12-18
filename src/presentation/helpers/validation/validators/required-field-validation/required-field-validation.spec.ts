import { describe, expect, test } from "vitest";
import { RequiredFieldValidation } from "./required-field-validation";
import { MissingParamError } from "@/presentation/errors";
import { faker } from "@faker-js/faker";

describe("RequiredFieldValidation", () => {
  test("Should return error message if field is empty", () => {
    const field = faker.word.sample();
    const sut = new RequiredFieldValidation(field);
    const error = sut.validate({ [field]: "" });
    expect(error).toEqual(new MissingParamError(field));
  });
});
