import { Authentication, AuthenticationModel } from "@/domain/usecases";

export class AuthenticationStub implements Authentication {
  constructor(private readonly value: string) {}

  async auth(_params: AuthenticationModel): Promise<string> {
    return this.value;
  }
}
