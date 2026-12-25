import { Validation } from "@/presentation/validation/protocols";

export class ValidationStub implements Validation {
  validate(_input: Record<string, unknown>): Error | null {
    return null;
  }
}
