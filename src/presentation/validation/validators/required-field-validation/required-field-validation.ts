import { MissingParamError } from "@/presentation/errors";
import { Validation } from "@/presentation/validation/protocols";

export class RequiredFieldValidation implements Validation {
  constructor(private readonly fieldName: string) {}

  validate(input: Record<string, unknown>): Error | null {
    if (!input[this.fieldName]) {
      return new MissingParamError(this.fieldName);
    }

    return null;
  }
}
