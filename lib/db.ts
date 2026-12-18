import { MongoClient, type Db } from "mongodb";

// Cache the client on globalThis so warm serverless instances reuse one
// connection pool instead of opening a new client per invocation.
const g = globalThis as unknown as { _pizzaMongo?: MongoClient };

// Tolerate values pasted with surrounding quotes/spaces (common env mistake):
// an untrimmed URI makes the driver fail instantly on every operation.
const uri = (process.env.MONGODB_URI || "mongodb://127.0.0.1:27017")
  .trim()
  .replace(/^["']|["']$/g, "")
  .trim();
const dbName = (process.env.MONGODB_DB || process.env.DB_NAME || "pizzahub").trim();

function topologyIsClosed(client: MongoClient): boolean {
  try {
    return !!((client as unknown as { topology?: { isClosed?: () => boolean } }).topology?.isClosed?.() ?? false);
  } catch {
    return false;
  }
}

function getClient(): MongoClient {
  // Recreate the client if a previous one was closed (e.g. topology closed
  // after a serverless freeze/thaw, or a failed initial connect). Without
  // this, every later request on the warm instance fails instantly with
  // MongoTopologyClosedError instead of recovering.
  if (!g._pizzaMongo || topologyIsClosed(g._pizzaMongo)) {
    g._pizzaMongo = new MongoClient(uri);
    // Connect eagerly and log failures loudly: silently swallowed connect
    // errors surface later as misleading topology errors in auth logs.
    void g._pizzaMongo.connect().catch((e: unknown) => {
      console.error("[db] MongoDB initial connect failed:", e instanceof Error ? e.message : e);
      if (g._pizzaMongo) g._pizzaMongo = undefined;
    });
  }
  return g._pizzaMongo;
}

export const mongoClient = getClient();

// Proxy Db: every collection()/operation resolves the *current* client at
// call time, recreating it first if its topology was closed. This keeps
// Better Auth's adapter working across Vercel freeze/thaw cycles.
export const db = new Proxy({} as Db, {
  get(_target, prop) {
    const real = getClient().db(dbName);
    if (prop === "collection") {
      return (name: string, options?: Record<string, unknown>) => real.collection(name, options);
    }
    const value = Reflect.get(real, prop, real);
    return typeof value === "function" ? value.bind(real) : value;
  },
}) as Db;
