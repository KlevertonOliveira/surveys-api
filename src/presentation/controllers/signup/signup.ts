import { InvalidParamError, MissingParamError } from "@/presentation/errors";
import { badRequest } from "@/presentation/helpers";
import {
  Controller,
  EmailValidator,
  HttpRequest,
  HttpResponse,
} from "@/presentation/protocols";

type Dependencies = {
  emailValidator: EmailValidator;
};

export class SignUpController implements Controller {
  constructor(private readonly deps: Dependencies) {}

  // @ts-ignore
  handle(httpRequest: HttpRequest): HttpResponse {
    if (!httpRequest.body.name) {
      return badRequest(new MissingParamError("name"));
    }

    if (!httpRequest.body.email) {
      return badRequest(new MissingParamError("email"));
    }

    if (!httpRequest.body.password) {
      return badRequest(new MissingParamError("password"));
    }

    if (!httpRequest.body.passwordConfirmation) {
      return badRequest(new MissingParamError("passwordConfirmation"));
    }

    const { email } = httpRequest.body;

    const isValid = this.deps.emailValidator.isValid(email);
    if (!isValid) return badRequest(new InvalidParamError("email"));
  }
}
