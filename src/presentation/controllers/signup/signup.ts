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
    const requiredFields = [
      "name",
      "email",
      "password",
      "passwordConfirmation",
    ];

    for (const field of requiredFields) {
      if (!httpRequest.body[field]) {
        return badRequest(new MissingParamError(field));
      }
    }

    const { email } = httpRequest.body;

    const isValid = this.deps.emailValidator.isValid(email);
    if (!isValid) return badRequest(new InvalidParamError("email"));
  }
}
