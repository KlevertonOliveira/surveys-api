import {
  Controller,
  HttpRequest,
  HttpStatusCode,
} from "@/presentation/protocols";
import { Request, Response } from "express";

export const adaptRoute = (controller: Controller) => {
  return async (req: Request, res: Response) => {
    const httpRequest: HttpRequest = {
      body: req.body,
    };

    const httpResponse = await controller.handle(httpRequest);

    if (httpResponse.statusCode === HttpStatusCode.ok) {
      res.status(httpResponse.statusCode).json(httpResponse.body);
      return;
    }

    res
      .status(httpResponse.statusCode)
      .json({ error: httpResponse.body.message });
  };
};
