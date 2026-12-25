import { DbAuthentication } from "@/data/usecases";
import { BcryptAdapter, JWTAdapter } from "@/infra/criptography";
import { MongoAccountRepository } from "@/infra/db/mongodb/repositories";
import { env } from "@/main/config/env";

export const makeDbAuthentication = (): DbAuthentication => {
  const encrypter = new JWTAdapter({ secret: env.jwtSecret });
  const hashComparer = new BcryptAdapter({ salt: 12 });
  const mongoAccountRepository = new MongoAccountRepository();

  return new DbAuthentication({
    encrypter,
    hashComparer,
    loadAccountByEmailRepository: mongoAccountRepository,
    updateAccessTokenRepository: mongoAccountRepository,
  });
};
