import { Authentication } from "@/domain/usecases";
import {
  Controller,
  HttpRequest,
  HttpResponse,
} from "@/presentation/protocols";
import {
  badRequest,
  ok,
  serverError,
  unauthorized,
} from "@/presentation/helpers";
import { Validation } from "@/presentation/validation/protocols";

type Dependencies = {
  authentication: Authentication;
  validation: Validation;
};

export class LoginController implements Controller {
  constructor(private readonly deps: Dependencies) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const validationError = this.deps.validation.validate(httpRequest.body);

      if (validationError) return badRequest(validationError);

      const { email, password } = httpRequest.body;

      const accessToken = await this.deps.authentication.auth({
        email,
        password,
      });

      if (!accessToken) return unauthorized();

      return ok({ accessToken });
    } catch (error) {
      return serverError(new Error(String(error)));
    }
  }
}
