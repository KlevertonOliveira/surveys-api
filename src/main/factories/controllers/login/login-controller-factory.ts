import { LoginController } from "@/presentation/controllers/";
import { Controller } from "@/presentation/protocols";
import { makeLoginValidation } from "@/main/factories/controllers/login/validation/login-validation-factory";
import { makeDbAuthentication } from "@/main/factories/usecases";
import { makeLogControllerDecoratorFactory } from "../../decorators";

export const makeLoginController = (): Controller => {
  const loginController = new LoginController({
    authentication: makeDbAuthentication(),
    validation: makeLoginValidation(),
  });

  return makeLogControllerDecoratorFactory(loginController);
};
