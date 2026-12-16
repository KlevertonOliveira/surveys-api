import { describe, expect, test, vi } from "vitest";
import { LogControllerDecorator } from "./log-controller-decorator";
import {
  Controller,
  HttpRequest,
  HttpResponse,
  HttpStatusCode,
} from "@/presentation/protocols";
import { faker } from "@faker-js/faker";

class ControllerStub implements Controller {
  handle(_httpRequest: HttpRequest): Promise<HttpResponse> {
    const httpResponse: HttpResponse = {
      statusCode: HttpStatusCode.ok,
      body: { name: faker.person.firstName() },
    };

    return Promise.resolve(httpResponse);
  }
}

type SutTypes = {
  controller: ControllerStub;
  sut: LogControllerDecorator;
};

const makeSut = (): SutTypes => {
  const controller = new ControllerStub();
  const sut = new LogControllerDecorator(controller);

  return {
    controller,
    sut,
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
});
