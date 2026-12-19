import { faker } from "@faker-js/faker";
import { describe, test, expect } from "vitest";
import { CompareFieldsValidation } from "./compare-fields-validation";
import { InvalidParamError } from "@/presentation/errors";

describe("CompareFieldsValidation", () => {
  test("Should return error if comparison result is invalid", () => {
    const field = faker.database.column();
    const fieldToCompare = faker.database.column();

    const sut = new CompareFieldsValidation(field, fieldToCompare);

    const result = sut.validate({
      [field]: faker.lorem.words(3),
      [fieldToCompare]: faker.lorem.words(4),
    });

    expect(result).toEqual(new InvalidParamError(fieldToCompare));
  });
});
