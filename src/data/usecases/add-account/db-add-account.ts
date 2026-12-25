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

  async add(accountData: AddAccountParams): Promise<AccountModel | null> {
    const account = await this.deps.loadAccountByEmailRepository.load(
      accountData.email,
    );

    if (account) return null;

    const hashedPassword = await this.deps.hasher.hash(accountData.password);

    const newAccount = await this.deps.addAccountRepository.add({
      ...accountData,
      password: hashedPassword,
    });

    return newAccount;
  }
}
