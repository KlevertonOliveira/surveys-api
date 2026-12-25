import { AddAccount, Authentication } from "@/domain/usecases";
import {
  Controller,
  HttpRequest,
  HttpResponse,
} from "@/presentation/protocols";
import { badRequest, ok, serverError } from "@/presentation/helpers";
import { Validation } from "@/presentation/validation/protocols";

type Dependencies = {
  addAccount: AddAccount;
  authentication: Authentication;
  validation: Validation;
};

export class SignUpController implements Controller {
  constructor(private readonly deps: Dependencies) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const validationError = this.deps.validation.validate(httpRequest.body);

      if (validationError) return badRequest(validationError);

      const { name, email, password } = httpRequest.body;
      await this.deps.addAccount.add({ name, email, password });

      const accessToken = await this.deps.authentication.auth({
        email,
        password,
      });

      return ok({ accessToken });
    } catch (error) {
      return serverError(new Error(String(error)));
    }
  }
}
