import { EmailValidator } from "@/data/protocols";
import { Validation } from "@/presentation/validation/protocols";

type Dependencies = {
  emailValidator: EmailValidator;
};

export class EmailValidation implements Validation {
  constructor(private readonly deps: Dependencies) {}
  // @ts-ignore
  validate({ email }: { email: string }): Error | null {
    this.deps.emailValidator.isValid(email);
  }
}
