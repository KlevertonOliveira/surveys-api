import { AccountModel } from "@/domain/models";
import { LoadAccountByEmailRepository } from "@/data/protocols";

export class LoadAccountByEmailRepositoryStub implements LoadAccountByEmailRepository {
  constructor(private readonly account?: AccountModel | null) {}

  async load(_mail: string): Promise<AccountModel | null> {
    return this.account || null;
  }
}
