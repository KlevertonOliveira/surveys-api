import { UpdateAccessTokenRepository } from "@/data/protocols";

export class UpdateAccessTokenRepositoryStub implements UpdateAccessTokenRepository {
  async updateAccessToken(_id: string, _accessToken: string): Promise<void> {
    return;
  }
}
