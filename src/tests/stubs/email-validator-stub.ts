import { EmailValidator } from "@/data/protocols";

export class EmailValidatorStub implements EmailValidator {
  isValid(_email: string): boolean {
    return true;
  }
}
