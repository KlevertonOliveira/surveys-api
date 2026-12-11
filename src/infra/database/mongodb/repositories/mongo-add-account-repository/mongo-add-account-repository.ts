import { AddAccountRepository } from "@/data/protocols";
import { AccountModel } from "@/domain/models";
import { AddAccountParams } from "@/domain/usecases";
import { MongoHelper } from "@/infra/database/mongodb/helpers/mongo-helper";
import { Collection, ObjectId } from "mongodb";

type AccountDocument = {
  _id?: ObjectId;
  name: string;
  email: string;
  password: string;
};

export class MongoAddAccountRepository implements AddAccountRepository {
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
}
