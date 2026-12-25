import {
  Controller,
  HttpRequest,
  HttpResponse,
} from "@/presentation/protocols";

export class ControllerStub implements Controller {
  constructor(private readonly httpResponse: HttpResponse) {}

  async handle(_httpRequest: HttpRequest): Promise<HttpResponse> {
    return this.httpResponse;
  }
}
