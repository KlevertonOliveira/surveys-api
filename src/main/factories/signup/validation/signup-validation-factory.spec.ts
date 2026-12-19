import { describe, test, expect } from "vitest";
import {
  CompareFieldsValidation,
  EmailValidation,
  RequiredFieldValidation,
  ValidationComposite,
} from "@/presentation/validation/validators";
import { makeSignUpValidation } from "./signup-validation-factory";
import { EmailValidator } from "@/data/protocols";

class EmailValidatorStub implements EmailValidator {
  isValid(_email: string): boolean {
    return true;
  }
}

describe("SignUpValidation Factory", () => {
  test("Should make ValidationComposite with correct validations", () => {
    const composite = makeSignUpValidation();

    expect(composite).toEqual(
      ValidationComposite.build([
        new RequiredFieldValidation("name"),
        new RequiredFieldValidation("email"),
        new RequiredFieldValidation("password"),
        new RequiredFieldValidation("confirmPassword"),
        new CompareFieldsValidation("password", "confirmPassword"),
        new EmailValidation({ emailValidator: new EmailValidatorStub() }),
      ]),
    );
  });
});
