import { describe, test, expect, vi } from "vitest";
import {
  CompareFieldsValidation,
  RequiredFieldValidation,
  ValidationComposite,
} from "@/presentation/helpers/validation/validators";
import { makeSignUpValidation } from "./signup-validation-factory";

vi.mock("@/presentation/helpers/validation/validators/validation-composite");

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
      ]),
    );
  });
});
