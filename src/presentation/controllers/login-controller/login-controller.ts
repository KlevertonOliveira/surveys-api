import { MissingParamError } from "@/presentation/errors";
import { badRequest } from "@/presentation/helpers";
import {
  Controller,
  HttpRequest,
  HttpResponse,
} from "@/presentation/protocols";

export class LoginController implements Controller {
  async handle(_httpRequest: HttpRequest): Promise<HttpResponse> {
    return badRequest(new MissingParamError("email"));
  }
}
