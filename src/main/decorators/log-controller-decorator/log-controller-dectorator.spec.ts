import { describe, expect, test, vi } from "vitest";
import { LogControllerDecorator } from "./log-controller-decorator";
import {
  Controller,
  HttpRequest,
  HttpResponse,
  HttpStatusCode,
} from "@/presentation/protocols";
import { faker } from "@faker-js/faker";
import { LogErrorRepository } from "@/data/protocols";
import { serverError } from "@/presentation/helpers";

const httpResponseMock: HttpResponse = {
  statusCode: HttpStatusCode.ok,
  body: { name: faker.person.firstName() },
};

class ControllerStub implements Controller {
  handle(_httpRequest: HttpRequest): Promise<HttpResponse> {
    return Promise.resolve(httpResponseMock);
  }
}

class LogErrorRepositoryStub implements LogErrorRepository {
  async logError(_error: string): Promise<void> {
    return Promise.resolve();
  }
}

type SutTypes = {
  controller: ControllerStub;
  sut: LogControllerDecorator;
  logErrorRepository: LogErrorRepository;
};

const makeSut = (): SutTypes => {
  const controller = new ControllerStub();
  const logErrorRepository = new LogErrorRepositoryStub();
  const sut = new LogControllerDecorator({ controller, logErrorRepository });

  return {
    sut,
    controller,
    logErrorRepository,
  };
};

describe("LogControllerDecorator", () => {
  test("Should call controller handle with correct value", async () => {
    const { sut, controller } = makeSut();
    const handleSpy = vi.spyOn(controller, "handle");

    const httpRequest = {
      body: {
        data: faker.string.alphanumeric(),
      },
    };

    await sut.handle(httpRequest);

    expect(handleSpy).toHaveBeenCalledWith(httpRequest);
  });

  test("Should return the same result of the controller", async () => {
    const { sut } = makeSut();

    const httpRequest = {
      body: {
        data: faker.string.alphanumeric(),
      },
    };

    const httpResponse = await sut.handle(httpRequest);

    expect(httpResponse).toBe(httpResponseMock);
  });

  test("Should call LogErrorRepository with correct error if controller returns a server error", async () => {
    const { sut, controller, logErrorRepository } = makeSut();

    const fakeError = new Error();
    const fakeErrorStack = faker.word.words();
    fakeError.stack = fakeErrorStack;

    const logSpy = vi.spyOn(logErrorRepository, "logError");
    vi.spyOn(controller, "handle").mockResolvedValue(serverError(fakeError));

    await sut.handle({ body: { data: faker.string.alphanumeric() } });

    expect(logSpy).toHaveBeenCalledOnce();
    expect(logSpy).toHaveBeenCalledWith(fakeErrorStack);
  });
});
