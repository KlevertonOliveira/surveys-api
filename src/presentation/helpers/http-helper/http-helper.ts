import { HttpResponse, HttpStatusCode } from "@/presentation/protocols";

export const badRequest = (error: Error): HttpResponse => {
  return {
    statusCode: HttpStatusCode.badRequest,
    body: error,
  };
};
