import { EmailValidator } from "@/data/protocols";
import { InvalidParamError, MissingParamError } from "@/presentation/errors";
import { badRequest } from "@/presentation/helpers";
import {
  Controller,
  HttpRequest,
  HttpResponse,
} from "@/presentation/protocols";

type Dependencies = {
  emailValidator: EmailValidator;
};

export class LoginController implements Controller {
  constructor(private readonly deps: Dependencies) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    if (!httpRequest.body.email) {
      return badRequest(new MissingParamError("email"));
    }

    if (!httpRequest.body.password) {
      return badRequest(new MissingParamError("password"));
    }

    const { email } = httpRequest.body;

    if (!this.deps.emailValidator.isValid(email)) {
      return badRequest(new InvalidParamError("email"));
    }

    // @ts-ignore
    return null;
  }
}
