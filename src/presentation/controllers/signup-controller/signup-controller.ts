import { AddAccount } from "@/domain/usecases";
import { EmailValidator } from "@/data/protocols";
import {
  Controller,
  HttpRequest,
  HttpResponse,
} from "@/presentation/protocols";
import { InvalidParamError, MissingParamError } from "@/presentation/errors";
import { badRequest, ok, serverError } from "@/presentation/helpers";

type Dependencies = {
  emailValidator: EmailValidator;
  addAccount: AddAccount;
};

export class SignUpController implements Controller {
  constructor(private readonly deps: Dependencies) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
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

      const account = await this.deps.addAccount.add({ name, email, password });

      return ok(account);
    } catch (error) {
      return serverError(new Error(String(error)));
    }
  }
}
