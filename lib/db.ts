import { MongoClient } from "mongodb";

const g = globalThis as unknown as { _pizzaMongo?: MongoClient };

export const mongoClient = (g._pizzaMongo ??= new MongoClient(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017"));
export const db = mongoClient.db(process.env.MONGODB_DB || process.env.DB_NAME || "pizzahub");
