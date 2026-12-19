import { describe, test, expect } from "vitest";
import { ValidationComposite } from "./validation-composite";
import { Validation } from "@/presentation/helpers/validation/protocols";
import { faker } from "@faker-js/faker";

export class ValidationSpy implements Validation {
  error: Error | null = null;

  constructor(readonly field: string) {}

  validate(_input: Record<string, unknown>): Error | null {
    return this.error;
  }
}

type SutTypes = {
  sut: ValidationComposite;
  validationSpyList: ValidationSpy[];
};

const makeSut = ({ fieldName }: { fieldName: string }): SutTypes => {
  const validationSpyList = [
    new ValidationSpy(fieldName),
    new ValidationSpy(fieldName),
  ];

  const sut = ValidationComposite.build(validationSpyList);

  return { sut, validationSpyList };
};

describe("ValidationComposite", () => {
  test("Should return error if any validation fails", () => {
    const fieldName = faker.database.column();
    const { sut, validationSpyList } = makeSut({ fieldName });

    const firstErrorMessage = faker.lorem.word();
    validationSpyList[0].error = new Error(firstErrorMessage);
    const secondErrorMessage = faker.lorem.word();
    validationSpyList[1].error = new Error(secondErrorMessage);

    const error = sut.validate({ [fieldName]: faker.lorem.word() });
    expect(error?.message).toBe(firstErrorMessage);
  });

  test("Should return null if all validations succeed", () => {
    const fieldName = faker.database.column();
    const { sut } = makeSut({ fieldName });

    const error = sut.validate({ [fieldName]: faker.lorem.word() });
    expect(error).toBeNull();
  });
});
