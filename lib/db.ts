import { MongoClient } from "mongodb";

// Cache the client on globalThis so warm serverless instances reuse one
// connection pool instead of opening a new client per invocation.
const g = globalThis as unknown as { _pizzaMongo?: MongoClient };

export const mongoClient = (g._pizzaMongo ??= new MongoClient(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017"));

// Connect eagerly: on a fresh serverless instance the topology is not
// connected yet, and adapter operations then fail instantly with
// MongoTopologyClosedError. Locally this was masked because earlier page
// loads had already auto-connected the client.
void mongoClient.connect().catch(() => {
  // Let the next cold instance recreate the client instead of reusing a dead one.
  if (g._pizzaMongo === mongoClient) g._pizzaMongo = undefined;
});

export const db = mongoClient.db(process.env.MONGODB_DB || process.env.DB_NAME || "pizzahub");
