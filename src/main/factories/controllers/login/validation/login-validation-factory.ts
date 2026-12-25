import { EmailValidatorAdapter } from "@/infra/validators";
import { Validation } from "@/presentation/validation/protocols";
import {
  RequiredFieldValidation,
  ValidationComposite,
} from "@/presentation/validation/validators";
import { EmailValidation } from "@/presentation/validation/validators/email-validation/email-validation";

export const makeLoginValidation = (): ValidationComposite => {
  const validations: Validation[] = [];

  validations.push(new RequiredFieldValidation("email"));
  validations.push(new RequiredFieldValidation("password"));

  validations.push(
    new EmailValidation({ emailValidator: new EmailValidatorAdapter() }),
  );

  return ValidationComposite.build(validations);
};
