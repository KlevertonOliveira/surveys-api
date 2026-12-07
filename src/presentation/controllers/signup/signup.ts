import { AddAccount } from "@/domain/usecases";
import { InvalidParamError, MissingParamError } from "@/presentation/errors";
import { badRequest, serverError } from "@/presentation/helpers";
import {
  Controller,
  EmailValidator,
  HttpRequest,
  HttpResponse,
  HttpStatusCode,
} from "@/presentation/protocols";

type Dependencies = {
  emailValidator: EmailValidator;
  addAccount: AddAccount;
};

export class SignUpController implements Controller {
  constructor(private readonly deps: Dependencies) {}

  // @ts-ignore
  handle(httpRequest: HttpRequest): HttpResponse {
    try {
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

      const { name, email, password, passwordConfirmation } = httpRequest.body;

      if (password !== passwordConfirmation) {
        return badRequest(new InvalidParamError("passwordConfirmation"));
      }

      const isValid = this.deps.emailValidator.isValid(email);
      if (!isValid) return badRequest(new InvalidParamError("email"));

      const account = this.deps.addAccount.add({ name, email, password });

      return {
        statusCode: HttpStatusCode.ok,
        body: account,
      };
    } catch (error) {
      console.error(error);
      return serverError();
    }
  }
}
