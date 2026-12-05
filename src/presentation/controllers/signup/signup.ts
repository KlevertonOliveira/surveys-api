import { MissingParamError } from "@/presentation/errors";
import { badRequest } from "@/presentation/helpers/http-helper/http-helper";
import { HttpRequest, HttpResponse } from "@/presentation/protocols";

export class SignUpController {
  handle(httpRequest: HttpRequest): HttpResponse {
    if (!httpRequest.body.name) {
      return badRequest(new MissingParamError("name"));
    }

    if (!httpRequest.body.email) {
      return badRequest(new MissingParamError("email"));
    }

    return badRequest(new MissingParamError("password"));
  }
}
