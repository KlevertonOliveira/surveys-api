import { DbAuthentication } from "@/data/usecases";
import { BcryptAdapter, JWTAdapter } from "@/infra/criptography";
import {
  MongoAccountRepository,
  MongoLogErrorRepository,
} from "@/infra/db/mongodb/repositories";
import { LoginController } from "@/presentation/controllers/";
import { Controller } from "@/presentation/protocols";
import { makeLoginValidation } from "./validation/login-validation-factory";
import { LogControllerDecorator } from "@/main/decorators";
import { env } from "@/main/config/env";

export const makeLoginController = (): Controller => {
  const encrypter = new JWTAdapter({ secret: env.jwtSecret });
  const hashComparer = new BcryptAdapter({ salt: 12 });
  const mongoAccountRepository = new MongoAccountRepository();

  const authentication = new DbAuthentication({
    encrypter,
    hashComparer,
    loadAccountByEmailRepository: mongoAccountRepository,
    updateAccessTokenRepository: mongoAccountRepository,
  });

  const validation = makeLoginValidation();

  const loginController = new LoginController({
    authentication,
    validation,
  });

  const logErrorRepository = new MongoLogErrorRepository();

  return new LogControllerDecorator({
    controller: loginController,
    logErrorRepository,
  });
};
