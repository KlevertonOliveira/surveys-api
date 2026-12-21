import { LoadAccountByEmailRepository } from "@/data/protocols";
import { Authentication, AuthenticationModel } from "@/domain/usecases";

type Dependencies = {
  loadAccountByEmailRepository: LoadAccountByEmailRepository;
};

export class DbAuthentication implements Authentication {
  constructor(private readonly deps: Dependencies) {}

  async auth(params: AuthenticationModel): Promise<string> {
    // @ts-ignore
    await this.deps.loadAccountByEmailRepository.load(params.email);

    return "";
  }
}
