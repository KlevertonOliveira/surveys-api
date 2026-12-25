import { Hasher } from "@/data/protocols";

export class HasherStub implements Hasher {
  constructor(private readonly hashedValue: string) {}

  async hash(_value: string): Promise<string> {
    return this.hashedValue;
  }
}
