import { LogErrorRepository } from "@/data/protocols";

export class LogErrorRepositoryStub implements LogErrorRepository {
  async logError(_error: string): Promise<void> {
    return Promise.resolve();
  }
}
