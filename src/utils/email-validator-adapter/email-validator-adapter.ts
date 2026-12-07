import { EmailValidator } from "@/presentation/protocols";

export class EmailValidatorAdapter implements EmailValidator {
  isValid(_email: string): boolean {
    return false;
  }
}
