import { Validation } from "@/presentation/helpers/validation/protocols";
import {
  CompareFieldsValidation,
  RequiredFieldValidation,
  ValidationComposite,
} from "@/presentation/helpers/validation/validators";

export const makeSignUpValidation = (): ValidationComposite => {
  const validations: Validation[] = [];
  const requiredFields = ["name", "email", "password", "confirmPassword"];

  for (const field of requiredFields) {
    validations.push(new RequiredFieldValidation(field));
  }

  validations.push(new CompareFieldsValidation("password", "confirmPassword"));

  return ValidationComposite.build(validations);
};
