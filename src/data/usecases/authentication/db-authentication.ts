import { LoadAccountByEmailRepository } from "@/data/protocols";
import { HashComparer, TokenGenerator } from "@/data/protocols/cryptography";
import { Authentication, AuthenticationModel } from "@/domain/usecases";

type Dependencies = {
  loadAccountByEmailRepository: LoadAccountByEmailRepository;
  hashComparer: HashComparer;
  tokenGenerator: TokenGenerator;
};

export class DbAuthentication implements Authentication {
  constructor(private readonly deps: Dependencies) {}

  async auth(params: AuthenticationModel): Promise<string | null> {
    const account = await this.deps.loadAccountByEmailRepository.load(
      params.email,
    );

    if (!account) return null;

    const isPasswordValid = await this.deps.hashComparer.compare(
      params.password,
      account.password,
    );

    if (!isPasswordValid) return null;

    const accessToken = await this.deps.tokenGenerator.generate(account.id);

    return accessToken;
  }
}
