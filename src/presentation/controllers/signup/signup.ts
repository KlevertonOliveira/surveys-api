import { HttpRequest, HttpResponse } from "@/presentation/protocols";

export class SignUpController {
  handle(httpRequest: HttpRequest): HttpResponse {
    if (!httpRequest.body.name) {
      return {
        body: new Error("Missing param: name"),
        statusCode: 400,
      };
    }

    return {
      body: new Error("Missing param: email"),
      statusCode: 400,
    };
  }
}
