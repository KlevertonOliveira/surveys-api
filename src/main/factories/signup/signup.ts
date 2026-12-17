import { DbAddAccount } from "@/data/usecases";
import { BcryptAdapter } from "@/infra/criptography";
import {
  MongoAddAccountRepository,
  MongoLogErrorRepository,
} from "@/infra/database/mongodb/repositories";
import { EmailValidatorAdapter } from "@/infra/validators";
import { LogControllerDecorator } from "@/main/decorators";
import { SignUpController } from "@/presentation/controllers";
import { Controller } from "@/presentation/protocols";

export const makeSignUpController = (): Controller => {
  const salt = 12;

  const addAccount = new DbAddAccount({
    addAccountRepository: new MongoAddAccountRepository(),
    encrypter: new BcryptAdapter(salt),
  });

  const emailValidator = new EmailValidatorAdapter();

  const signUpController = new SignUpController({
    addAccount,
    emailValidator,
  });

  const logErrorRepository = new MongoLogErrorRepository();

  return new LogControllerDecorator({
    controller: signUpController,
    logErrorRepository,
  });
};
