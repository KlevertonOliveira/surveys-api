import { Encrypter } from "@/data/protocols";
import { AccountModel } from "@/domain/models";
import { AddAccount, AddAccountParams } from "@/domain/usecases";

type Dependencies = {
  encrypter: Encrypter;
};

export class DbAddAccount implements AddAccount {
  constructor(private readonly deps: Dependencies) {}

  async add(params: AddAccountParams): Promise<AccountModel> {
    await this.deps.encrypter.encrypt(params.password);

    // @ts-ignore
    return new Promise((resolve) => resolve(null));
  }
}
