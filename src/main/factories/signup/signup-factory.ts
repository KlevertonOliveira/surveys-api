import { DbAddAccount, DbAuthentication } from "@/data/usecases";
import { BcryptAdapter, JWTAdapter } from "@/infra/criptography";
import {
  MongoAccountRepository,
  MongoLogErrorRepository,
} from "@/infra/db/mongodb/repositories";
import { LogControllerDecorator } from "@/main/decorators";
import { SignUpController } from "@/presentation/controllers";
import { Controller } from "@/presentation/protocols";
import { makeSignUpValidation } from "./validation/signup-validation-factory";
import { env } from "@/main/config/env";

export const makeSignUpController = (): Controller => {
  const salt = 12;

  const mongoAccountRepository = new MongoAccountRepository();

  const addAccount = new DbAddAccount({
    addAccountRepository: mongoAccountRepository,
    loadAccountByEmailRepository: mongoAccountRepository,
    hasher: new BcryptAdapter({ salt }),
  });

  const validation = makeSignUpValidation();

  const encrypter = new JWTAdapter({ secret: env.jwtSecret });
  const hashComparer = new BcryptAdapter({ salt: 12 });

  const authentication = new DbAuthentication({
    encrypter,
    hashComparer,
    loadAccountByEmailRepository: mongoAccountRepository,
    updateAccessTokenRepository: mongoAccountRepository,
  });

  const signUpController = new SignUpController({
    addAccount,
    validation,
    authentication,
  });

  const logErrorRepository = new MongoLogErrorRepository();

  return new LogControllerDecorator({
    controller: signUpController,
    logErrorRepository,
  });
};
