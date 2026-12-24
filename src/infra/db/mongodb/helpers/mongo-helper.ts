import { Collection, Db, Document, MongoClient } from "mongodb";

export class MongoHelper {
  private static client?: MongoClient;
  private static database?: Db;

  static async connect(uri: string, databaseName: string): Promise<void> {
    const client = new MongoClient(uri);
    try {
      await client.connect();

      this.client = client;
      this.database = client.db(databaseName);
    } catch (error) {
      await client.close();
      throw error;
    }
  }

  static async disconnect(): Promise<void> {
    const client = this.client;

    this.client = undefined;
    this.database = undefined;

    if (client) await client.close();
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
