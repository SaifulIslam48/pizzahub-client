import { API_URL } from "./constants";

export class ApiError extends Error {
  status: number;
  errors?: Record<string, string>;
  code?: string;
  constructor(message: string, status: number, extra?: { errors?: Record<string, string>; code?: string }) {
    super(message);
    this.status = status;
    this.errors = extra?.errors;
    this.code = extra?.code;
  }
}

let cached: { token: string; exp: number } | null = null;

export const clearToken = () => {
  cached = null;
};

async function getToken(force = false): Promise<string> {
  if (!force && cached && cached.exp - 60_000 > Date.now()) return cached.token;
  const res = await fetch("/api/auth/token", { credentials: "include", cache: "no-store" });
  if (!res.ok) throw new ApiError("You are not signed in", 401);
  const { token } = (await res.json()) as { token: string };
  let exp = Date.now() + 10 * 60_000;
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    if (payload.exp) exp = payload.exp * 1000;
  } catch {}
  cached = { token, exp };
  return token;
}

type Options = { method?: string; body?: unknown; auth?: boolean };

export async function api<T = unknown>(path: string, { method = "GET", body, auth = true }: Options = {}): Promise<T> {
  const doFetch = async (force: boolean) => {
    const headers: Record<string, string> = {};
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (auth) headers.Authorization = `Bearer ${await getToken(force)}`;
    return fetch(`${API_URL}${path}`, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined, cache: "no-store" });
  };

  let res: Response;
  try {
    res = await doFetch(false);
    if (res.status === 401 && auth) res = await doFetch(true); // expired token -> fetch a fresh one once
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw new ApiError("Cannot reach the server. Please check your connection and try again.", 0);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data?.message || `Request failed (${res.status})`, res.status, { errors: data?.errors, code: data?.code });
  return data as T;
}

export async function uploadImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new ApiError("Please choose an image file", 400);
  if (file.size > 4 * 1024 * 1024) throw new ApiError("Image must be smaller than 4 MB", 400);
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body: fd, credentials: "include" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.url) throw new ApiError(data?.message || "Image upload failed", res.status);
  return data.url as string;
}
