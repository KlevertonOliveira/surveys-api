import { MissingParamError } from "@/presentation/errors";
import { HttpRequest, HttpResponse } from "@/presentation/protocols";

export class SignUpController {
  handle(httpRequest: HttpRequest): HttpResponse {
    if (!httpRequest.body.name) {
      return {
        body: new MissingParamError("name"),
        statusCode: 400,
      };
    }

    return {
      body: new MissingParamError("email"),
      statusCode: 400,
    };
  }
}
