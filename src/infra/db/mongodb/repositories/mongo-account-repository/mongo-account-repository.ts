import {
  AddAccountRepository,
  LoadAccountByEmailRepository,
  UpdateAccessTokenRepository,
} from "@/data/protocols";
import { AccountModel } from "@/domain/models";
import { AddAccountParams } from "@/domain/usecases";
import { MongoHelper } from "@/infra/db/mongodb/helpers/mongo-helper";
import { Collection, ObjectId } from "mongodb";

type AccountDocument = {
  _id?: ObjectId;
  name: string;
  email: string;
  password: string;
};

export class MongoAccountRepository
  implements
    AddAccountRepository,
    LoadAccountByEmailRepository,
    UpdateAccessTokenRepository
{
  private readonly collection: Collection<AccountDocument>;

  constructor() {
    this.collection = MongoHelper.getCollection<AccountDocument>("accounts");
  }

  async add(accountData: AddAccountParams): Promise<AccountModel> {
    const account = await this.collection.insertOne({ ...accountData });

    return {
      ...accountData,
      id: account.insertedId.toString(),
    };
  }

  async load(email: string): Promise<AccountModel | null> {
    const account = await this.collection.findOne({ email });

    if (!account) return null;

    return {
      ...account,
      id: account._id.toString(),
    };
  }

  async updateAccessToken(id: string, token: string): Promise<void> {
    await this.collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { accessToken: token } },
    );
  }
}
