import { LogErrorRepository } from "@/data/protocols";
import {
  Controller,
  HttpRequest,
  HttpResponse,
  HttpStatusCode,
} from "@/presentation/protocols";

type Dependencies = {
  controller: Controller;
  logErrorRepository: LogErrorRepository;
};

export class LogControllerDecorator implements Controller {
  constructor(private readonly deps: Dependencies) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    const httpResponse = await this.deps.controller.handle(httpRequest);

    if (httpResponse.statusCode === HttpStatusCode.serverError) {
      await this.deps.logErrorRepository.logError(httpResponse.body.stack);
    }

    return httpResponse;
  }
}
