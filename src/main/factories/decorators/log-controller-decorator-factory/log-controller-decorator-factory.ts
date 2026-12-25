import { MongoLogErrorRepository } from "@/infra/db/mongodb/repositories";
import { LogControllerDecorator } from "@/main/decorators";
import { Controller } from "@/presentation/protocols";

export const makeLogControllerDecoratorFactory = (
  controller: Controller,
): LogControllerDecorator => {
  return new LogControllerDecorator({
    controller,
    logErrorRepository: new MongoLogErrorRepository(),
  });
};
