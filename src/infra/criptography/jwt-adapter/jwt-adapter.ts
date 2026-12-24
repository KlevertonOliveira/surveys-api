import { Encrypter } from "@/data/protocols";
import jwt from "jsonwebtoken";

type Dependencies = {
  secret: string;
};

export class JWTAdapter implements Encrypter {
  constructor(private readonly deps: Dependencies) {}

  async encrypt(value: string): Promise<string> {
    return jwt.sign({ id: value }, this.deps.secret);
  }
}
