import { Db, MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const databaseName = process.env.MONGODB_DB || "pulse";

declare global {
  // eslint-disable-next-line no-var
  var pulseMongoClient: Promise<MongoClient> | undefined;
}

export function isMongoConfigured() {
  return Boolean(uri);
}

export async function getDatabase(): Promise<Db> {
  if (!uri) throw new Error("MONGODB_URI is not configured");
  if (!global.pulseMongoClient) {
    const client = new MongoClient(uri, { maxPoolSize: 10 });
    global.pulseMongoClient = client.connect();
  }
  return (await global.pulseMongoClient).db(databaseName);
}
