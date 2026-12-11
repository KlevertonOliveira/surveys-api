import { Collection, Db, Document, MongoClient } from "mongodb";

export class MongoHelper {
  private static client: MongoClient;
  private static database: Db;

  static async connect(uri: string, databaseName: string): Promise<void> {
    this.client = new MongoClient(uri);

    await this.client.connect();

    this.database = this.client.db(databaseName);
  }

  static async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.client = undefined as unknown as MongoClient;
    }
  }

  static getCollection<T extends Document>(name: string): Collection<T> {
    if (!this.database) {
      throw new Error("MongoDB not connected");
    }

    return this.database.collection<T>(name);
  }

  static getDatabase(): Db {
    if (!this.database) {
      throw new Error("MongoDB not connected");
    }

    return this.database;
  }
}
