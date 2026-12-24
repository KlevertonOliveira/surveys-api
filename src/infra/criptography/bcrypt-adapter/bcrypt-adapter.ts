import { HashComparer, Hasher } from "@/data/protocols";
import bcrypt from "bcrypt";

type Dependencies = {
  salt: number;
};

export class BcryptAdapter implements Hasher, HashComparer {
  constructor(private readonly deps: Dependencies) {}

  async hash(value: string): Promise<string> {
    return await bcrypt.hash(value, this.deps.salt);
  }

  async compare(value: string, hash: string): Promise<boolean> {
    return await bcrypt.compare(value, hash);
  }
}
