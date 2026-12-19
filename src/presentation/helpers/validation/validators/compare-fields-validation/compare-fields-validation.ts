import { InvalidParamError } from "@/presentation/errors";
import { Validation } from "@/presentation/helpers/validation/protocols";

export class CompareFieldsValidation implements Validation {
  constructor(
    private readonly field: string,
    private readonly fieldToCompare: string,
  ) {}

  validate(input: Record<string, string>): Error | null {
    return input[this.field] !== input[this.fieldToCompare]
      ? new InvalidParamError(this.fieldToCompare)
      : null;
  }
}
