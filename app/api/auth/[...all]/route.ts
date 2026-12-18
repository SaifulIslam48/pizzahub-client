import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

// MongoDB driver requires the Node.js runtime (never Edge).
export const runtime = "nodejs";

export const { GET, POST } = toNextJsHandler(auth);
