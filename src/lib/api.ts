import type { ApiErrorBody, User } from "./types";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
  }
}

interface Session {
  accessToken: string;
  user: User;
}

let accessToken: string | null = null;
let refreshing: Promise<Session | null> | null = null;
const listeners = new Set<(user: User | null) => void>();

export function onSessionChange(listener: (user: User | null) => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setSession(session: Session | null) {
  accessToken = session?.accessToken ?? null;
  listeners.forEach((l) => l(session?.user ?? null));
}

/** Uses the httpOnly refresh cookie (first-party via the /api rewrite) to get a new access token. */
export function refreshSession(): Promise<Session | null> {
  refreshing ??= fetch("/api/auth/refresh", { method: "POST", credentials: "include" })
    .then(async (res) => (res.ok ? ((await res.json()) as Session) : null))
    .catch(() => null)
    .then((session) => {
      setSession(session);
      return session;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

export async function api<T>(path: string, init: RequestInit & { json?: unknown; retry?: boolean } = {}): Promise<T> {
  const { json, retry = true, headers, ...rest } = init;
  const res = await fetch(`/api${path}`, {
    ...rest,
    credentials: "include",
    headers: {
      ...(json !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...headers,
    },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  });

  if (res.status === 401 && retry && !path.startsWith("/auth/")) {
    if (await refreshSession()) return api<T>(path, { ...init, retry: false });
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as ApiErrorBody | null;
    throw new ApiError(res.status, body?.code ?? "ERROR", body?.message ?? res.statusText, body?.details);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}
