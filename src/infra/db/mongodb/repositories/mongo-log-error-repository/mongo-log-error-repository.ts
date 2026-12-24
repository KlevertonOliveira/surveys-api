import { LogErrorRepository } from "@/data/protocols";
import { Collection, ObjectId } from "mongodb";
import { MongoHelper } from "../../helpers/mongo-helper";

type ErrorDocument = {
  _id?: ObjectId;
  stack: string;
  date: Date;
};

export class MongoLogErrorRepository implements LogErrorRepository {
  private readonly collection: Collection<ErrorDocument>;

  constructor() {
    this.collection = MongoHelper.getCollection<ErrorDocument>("errors");
  }

  async logError(stack: string): Promise<void> {
    await this.collection.insertOne({ stack, date: new Date() });
  }
}
