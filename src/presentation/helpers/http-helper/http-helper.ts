import { ServerError, UnauthorizedError } from "@/presentation/errors";
import { HttpResponse, HttpStatusCode } from "@/presentation/protocols";

export const badRequest = (error: Error): HttpResponse => {
  return {
    statusCode: HttpStatusCode.badRequest,
    body: error,
  };
};

export const unauthorized = (): HttpResponse => {
  return {
    statusCode: HttpStatusCode.unauthorized,
    body: new UnauthorizedError(),
  };
};

export const forbidden = (error: Error): HttpResponse => {
  return {
    statusCode: HttpStatusCode.forbidden,
    body: error,
  };
};

export const serverError = (error: Error): HttpResponse => {
  return {
    statusCode: HttpStatusCode.serverError,
    body: new ServerError(error.stack),
  };
};

export const ok = (data: unknown): HttpResponse => {
  return {
    statusCode: HttpStatusCode.ok,
    body: data,
  };
};
