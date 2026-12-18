import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { ObjectId } from "mongodb";
import { db, mongoClient } from "./db";

const baseURL = (process.env.BETTER_AUTH_URL || "http://localhost:3000").replace(/\/$/, "");
const PUBLIC_ROLES = ["vendor", "customer"];

const readCookie = (header: string | null | undefined, name: string) =>
  header?.split(";").map((c) => c.trim()).find((c) => c.startsWith(name + "="))?.slice(name.length + 1);

export const auth = betterAuth({
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  // transaction:false — adapter transaction sessions (startSession) are fragile
  // across Vercel serverless freeze/thaw and caused MongoTopologyClosedError
  // 500s on fresh instances. Auth operations still run sequentially per step.
  database: mongodbAdapter(db, { client: mongoClient, transaction: false }),
  trustedOrigins: [baseURL],

  emailAndPassword: { enabled: true, minPasswordLength: 6, autoSignIn: true },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    },
  },

  user: {
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "customer", input: true },
      businessName: { type: "string", required: false, input: true },
      // Not writable from the client: only the server / Stripe webhook can change these
      isBlocked: { type: "boolean", required: false, defaultValue: false, input: false },
      subscriptionPlan: { type: "string", required: false, defaultValue: "free", input: false },
      subscriptionExpiresAt: { type: "date", required: false, input: false },
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email") {
        const password = String(ctx.body?.password ?? "");
        if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
          throw new APIError("BAD_REQUEST", { message: "Password must be at least 6 characters with one uppercase and one lowercase letter" });
        }
      }
    }),
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user, ctx) => {
          const incoming = String((user as Record<string, unknown>).role ?? "");
          let role = PUBLIC_ROLES.includes(incoming) ? incoming : "customer";
          if (ctx?.path?.startsWith("/callback")) {
            const fromCookie = readCookie(ctx.request?.headers.get("cookie"), "ph_role");
            role = fromCookie && PUBLIC_ROLES.includes(fromCookie) ? fromCookie : "customer";
          }
          return { data: { ...user, role, isBlocked: false, subscriptionPlan: "free" } };
        },
      },
    },
    session: {
      create: {
        before: async (session) => {
          try {
            const u = await db.collection("user").findOne({ _id: new ObjectId(String(session.userId)) });
            if (u?.isBlocked) throw new APIError("FORBIDDEN", { message: "Your account is blocked. Contact support." });
          } catch (e) {
            if (e instanceof APIError) throw e;
          }
        },
      },
    },
  },

  plugins: [
    jwt({
      jwt: {
        issuer: baseURL,
        audience: baseURL,
        expirationTime: "1h",
        definePayload: ({ user }) => ({ id: user.id, email: user.email }),
      },
    }),
    nextCookies(),
  ],
});
