import { AccountModel } from "@/domain/models";
import { AddAccountParams } from "@/domain/usecases";
import { AddAccountRepository } from "@/data/protocols";

export class AddAccountRepositoryStub implements AddAccountRepository {
  constructor(private readonly account: AccountModel) {}

  async add(_accountData: AddAccountParams): Promise<AccountModel> {
    return this.account;
  }
}
