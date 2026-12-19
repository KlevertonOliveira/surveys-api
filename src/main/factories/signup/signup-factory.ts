import { DbAddAccount } from "@/data/usecases";
import { BcryptAdapter } from "@/infra/criptography";
import {
  MongoAddAccountRepository,
  MongoLogErrorRepository,
} from "@/infra/database/mongodb/repositories";
import { LogControllerDecorator } from "@/main/decorators";
import { SignUpController } from "@/presentation/controllers";
import { Controller } from "@/presentation/protocols";
import { makeSignUpValidation } from "./validation/signup-validation-factory";

export const makeSignUpController = (): Controller => {
  const salt = 12;

  const addAccount = new DbAddAccount({
    addAccountRepository: new MongoAddAccountRepository(),
    encrypter: new BcryptAdapter(salt),
  });

  const validation = makeSignUpValidation();

  const signUpController = new SignUpController({
    addAccount,
    validation,
  });

  const logErrorRepository = new MongoLogErrorRepository();

  return new LogControllerDecorator({
    controller: signUpController,
    logErrorRepository,
  });
};
