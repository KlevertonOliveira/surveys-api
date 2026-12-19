import { Validation } from "@/presentation/validation/protocols";

export class ValidationComposite implements Validation {
  private constructor(private readonly validators: Validation[]) {}

  static build(validators: Validation[]) {
    return new ValidationComposite(validators);
  }

  validate(input: Record<string, unknown>): Error | null {
    for (const validator of this.validators) {
      const result = validator.validate(input);
      if (result instanceof Error) return result;
    }

    return null;
  }
}
