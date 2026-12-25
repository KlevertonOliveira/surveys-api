import { SignUpController } from "@/presentation/controllers";
import { Controller } from "@/presentation/protocols";
import {
  makeDbAddAccount,
  makeDbAuthentication,
} from "@/main/factories/usecases";
import { makeLogControllerDecoratorFactory } from "@/main/factories/decorators";
import { makeSignUpValidation } from "@/main/factories/controllers/signup/validation/signup-validation-factory";

export const makeSignUpController = (): Controller => {
  const signUpController = new SignUpController({
    addAccount: makeDbAddAccount(),
    validation: makeSignUpValidation(),
    authentication: makeDbAuthentication(),
  });

  return makeLogControllerDecoratorFactory(signUpController);
};
