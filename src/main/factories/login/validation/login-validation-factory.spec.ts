import { describe, test, expect } from "vitest";
import {
  EmailValidation,
  RequiredFieldValidation,
  ValidationComposite,
} from "@/presentation/validation/validators";
import { EmailValidator } from "@/data/protocols";
import { makeLoginValidation } from "./login-validation-factory";

class EmailValidatorStub implements EmailValidator {
  isValid(_email: string): boolean {
    return true;
  }
}

describe("LoginValidation Factory", () => {
  test("Should make ValidationComposite with correct validations", () => {
    const composite = makeLoginValidation();

    expect(composite).toEqual(
      ValidationComposite.build([
        new RequiredFieldValidation("email"),
        new RequiredFieldValidation("password"),
        new EmailValidation({ emailValidator: new EmailValidatorStub() }),
      ]),
    );
  });
});
