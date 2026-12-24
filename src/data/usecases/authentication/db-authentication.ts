import {
  LoadAccountByEmailRepository,
  HashComparer,
  Encrypter,
  UpdateAccessTokenRepository,
} from "@/data/protocols";
import { Authentication, AuthenticationModel } from "@/domain/usecases";

type Dependencies = {
  loadAccountByEmailRepository: LoadAccountByEmailRepository;
  hashComparer: HashComparer;
  encrypter: Encrypter;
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

    const accessToken = await this.deps.encrypter.encrypt(account.id);
    await this.deps.updateAccessTokenRepository.updateAccessToken(
      account.id,
      accessToken,
    );

    return accessToken;
  }
}
