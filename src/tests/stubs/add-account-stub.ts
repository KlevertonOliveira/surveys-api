import { AccountModel } from "@/domain/models";
import { AddAccount, AddAccountParams } from "@/domain/usecases";

export class AddAccountStub implements AddAccount {
  constructor(private readonly account: AccountModel) {}

  async add(_account: AddAccountParams): Promise<AccountModel> {
    return this.account;
  }
}
