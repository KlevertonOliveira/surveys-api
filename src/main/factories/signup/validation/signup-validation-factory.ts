import { EmailValidatorAdapter } from "@/infra/validators";
import { Validation } from "@/presentation/validation/protocols";
import {
  CompareFieldsValidation,
  RequiredFieldValidation,
  ValidationComposite,
} from "@/presentation/validation/validators";
import { EmailValidation } from "@/presentation/validation/validators/email-validation/email-validation";

export const makeSignUpValidation = (): ValidationComposite => {
  const validations: Validation[] = [];
  const requiredFields = ["name", "email", "password", "confirmPassword"];

  for (const field of requiredFields) {
    validations.push(new RequiredFieldValidation(field));
  }

  validations.push(new CompareFieldsValidation("password", "confirmPassword"));

  validations.push(
    new EmailValidation({ emailValidator: new EmailValidatorAdapter() }),
  );

  return ValidationComposite.build(validations);
};
