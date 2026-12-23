import {
  LoadAccountByEmailRepository,
  HashComparer,
  TokenGenerator,
  UpdateAccessTokenRepository,
} from "@/data/protocols";
import { Authentication, AuthenticationModel } from "@/domain/usecases";

type Dependencies = {
  loadAccountByEmailRepository: LoadAccountByEmailRepository;
  hashComparer: HashComparer;
  tokenGenerator: TokenGenerator;
  updateAccessTokenRepository: UpdateAccessTokenRepository;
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
    await this.deps.updateAccessTokenRepository.update(account.id, accessToken);

    return accessToken;
  }
}
