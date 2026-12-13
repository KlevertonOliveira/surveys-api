import { DbAddAccount } from "@/data/usecases";
import { BcryptAdapter } from "@/infra/criptography";
import { MongoAddAccountRepository } from "@/infra/database/mongodb/repositories";
import { EmailValidatorAdapter } from "@/infra/validators";
import { SignUpController } from "@/presentation/controllers";

export const makeSignUpController = (): SignUpController => {
  const salt = 12;

  const addAccount = new DbAddAccount({
    addAccountRepository: new MongoAddAccountRepository(),
    encrypter: new BcryptAdapter(salt),
  });

  const emailValidator = new EmailValidatorAdapter();

  return new SignUpController({
    addAccount,
    emailValidator,
  });
};
