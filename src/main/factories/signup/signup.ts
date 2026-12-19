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
import { makeSignUpValidation } from "./validation/signup-validation-factory";

export const makeSignUpController = (): Controller => {
  const salt = 12;

  const addAccount = new DbAddAccount({
    addAccountRepository: new MongoAddAccountRepository(),
    encrypter: new BcryptAdapter(salt),
  });

  const emailValidator = new EmailValidatorAdapter();
  const validation = makeSignUpValidation();

  const signUpController = new SignUpController({
    addAccount,
    emailValidator,
    validation,
  });

  const logErrorRepository = new MongoLogErrorRepository();

  return new LogControllerDecorator({
    controller: signUpController,
    logErrorRepository,
  });
};
