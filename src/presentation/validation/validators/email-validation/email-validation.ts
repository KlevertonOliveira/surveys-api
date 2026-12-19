import { EmailValidator } from "@/data/protocols";
import { InvalidParamError } from "@/presentation/errors";
import { Validation } from "@/presentation/validation/protocols";

type Dependencies = {
  emailValidator: EmailValidator;
};

export class EmailValidation implements Validation {
  constructor(private readonly deps: Dependencies) {}

  validate({ email }: { email: string }): Error | null {
    const isValid = this.deps.emailValidator.isValid(email);

    if (!isValid) return new InvalidParamError("email");

    return null;
  }
}
