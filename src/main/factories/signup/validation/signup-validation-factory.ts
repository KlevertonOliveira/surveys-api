import { Validation } from "@/presentation/helpers/validation/protocols";
import {
  RequiredFieldValidation,
  ValidationComposite,
} from "@/presentation/helpers/validation/validators";

export const makeSignUpValidation = (): ValidationComposite => {
  const validations: Validation[] = [];
  const requiredFields = ["name", "email", "password", "confirmPassword"];

  for (const field of requiredFields) {
    validations.push(new RequiredFieldValidation(field));
  }

  return ValidationComposite.build(validations);
};
