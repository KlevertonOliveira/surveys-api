import { EmailValidator } from "@/data/protocols";
import { Authentication } from "@/domain/usecases";
import { InvalidParamError, MissingParamError } from "@/presentation/errors";
import { badRequest, serverError, unauthorized } from "@/presentation/helpers";
import {
  Controller,
  HttpRequest,
  HttpResponse,
} from "@/presentation/protocols";

type Dependencies = {
  emailValidator: EmailValidator;
  authentication: Authentication;
};

export class LoginController implements Controller {
  constructor(private readonly deps: Dependencies) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { email, password } = httpRequest.body;

      if (!email) return badRequest(new MissingParamError("email"));
      if (!password) return badRequest(new MissingParamError("password"));

      const isEmailValid = this.deps.emailValidator.isValid(email);

      if (!isEmailValid) return badRequest(new InvalidParamError("email"));

      const accessToken = await this.deps.authentication.auth(email, password);
      if (!accessToken) return unauthorized();

      // @ts-ignore
      return null;
    } catch (error) {
      return serverError(new Error(String(error)));
    }
  }
}
