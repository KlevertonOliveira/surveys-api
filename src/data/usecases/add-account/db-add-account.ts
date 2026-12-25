import {
  AddAccountRepository,
  Hasher,
  LoadAccountByEmailRepository,
} from "@/data/protocols";
import { AccountModel } from "@/domain/models";
import { AddAccount, AddAccountParams } from "@/domain/usecases";

type Dependencies = {
  hasher: Hasher;
  addAccountRepository: AddAccountRepository;
  loadAccountByEmailRepository: LoadAccountByEmailRepository;
};

export class DbAddAccount implements AddAccount {
  constructor(private readonly deps: Dependencies) {}

  async add(accountData: AddAccountParams): Promise<AccountModel> {
    await this.deps.loadAccountByEmailRepository.load(accountData.email);

    const hashedPassword = await this.deps.hasher.hash(accountData.password);

    const account = await this.deps.addAccountRepository.add({
      ...accountData,
      password: hashedPassword,
    });

    return account;
  }
}
