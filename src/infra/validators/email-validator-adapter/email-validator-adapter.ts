import { EmailValidator } from "@/data/protocols";
import { z } from "zod";

export class EmailValidatorAdapter implements EmailValidator {
  isValid(email: string): boolean {
    return z.email().safeParse(email).success;
  }
}
