import { LoadAccountByEmailRepository } from "@/data/protocols";
import { HashComparer } from "@/data/protocols/cryptography/hash-comparer";
import { Authentication, AuthenticationModel } from "@/domain/usecases";

type Dependencies = {
  loadAccountByEmailRepository: LoadAccountByEmailRepository;
  hashComparer: HashComparer;
};

export class DbAuthentication implements Authentication {
  constructor(private readonly deps: Dependencies) {}

  async auth(params: AuthenticationModel): Promise<string | null> {
    const account = await this.deps.loadAccountByEmailRepository.load(
      params.email,
    );

    if (!account) return null;

    await this.deps.hashComparer.compare(params.password, account.password);
    return null;
  }
}
