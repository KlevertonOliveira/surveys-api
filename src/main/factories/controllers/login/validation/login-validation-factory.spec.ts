import { describe, test, expect } from "vitest";
import {
  EmailValidation,
  RequiredFieldValidation,
  ValidationComposite,
} from "@/presentation/validation/validators";
import { makeLoginValidation } from "@/main/factories/controllers/login/validation/login-validation-factory";
import { EmailValidatorStub } from "@/tests/stubs";

describe("LoginValidation Factory", () => {
  test("Should make ValidationComposite with correct validations", () => {
    const composite = makeLoginValidation();

    expect(composite).toEqual(
      ValidationComposite.build([
        new RequiredFieldValidation("email"),
        new RequiredFieldValidation("password"),
        new EmailValidation({
          emailValidator: new EmailValidatorStub(),
        }),
      ]),
    );
  });
});
