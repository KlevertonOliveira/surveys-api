import { Encrypter } from "@/data/protocols";

export class EncrypterStub implements Encrypter {
  constructor(private readonly value: string) {}

  async encrypt(_id: string): Promise<string> {
    return this.value;
  }
}
