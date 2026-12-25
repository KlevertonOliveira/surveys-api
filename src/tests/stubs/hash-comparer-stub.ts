import { HashComparer } from "@/data/protocols";

export class HashComparerStub implements HashComparer {
  constructor(private readonly isValid: boolean) {}

  async compare(_value: string, _hash: string): Promise<boolean> {
    return this.isValid;
  }
}
