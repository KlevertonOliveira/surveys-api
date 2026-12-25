import { DbAddAccount } from "@/data/usecases";
import { BcryptAdapter } from "@/infra/criptography";
import { MongoAccountRepository } from "@/infra/db/mongodb/repositories";

export const makeDbAddAccount = (): DbAddAccount => {
  const salt = 12;

  const mongoAccountRepository = new MongoAccountRepository();

  return new DbAddAccount({
    addAccountRepository: mongoAccountRepository,
    loadAccountByEmailRepository: mongoAccountRepository,
    hasher: new BcryptAdapter({ salt }),
  });
};
