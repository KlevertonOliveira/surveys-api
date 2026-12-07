import { AddAccountRepository, Encrypter } from "@/data/protocols";
import { AccountModel } from "@/domain/models";
import { AddAccount, AddAccountParams } from "@/domain/usecases";

type Dependencies = {
  encrypter: Encrypter;
  addAccountRepository: AddAccountRepository;
};

export class DbAddAccount implements AddAccount {
  constructor(private readonly deps: Dependencies) {}

  async add(accountData: AddAccountParams): Promise<AccountModel> {
    const hashedPassword = await this.deps.encrypter.encrypt(
      accountData.password,
    );

    const account = await this.deps.addAccountRepository.add({
      ...accountData,
      password: hashedPassword,
    });

    return account;
  }
}
