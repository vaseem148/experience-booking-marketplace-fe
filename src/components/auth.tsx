"use client";

import { useQueryClient } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api, onSessionChange, refreshSession, setSession } from "@/lib/api";
import type { Role, User } from "@/lib/types";

interface AuthState {
  user: User | null;
  ready: boolean;
  login(email: string, password: string): Promise<User>;
  register(input: { name: string; email: string; password: string; role?: Role; companyName?: string }): Promise<User>;
  logout(): Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    const off = onSessionChange(setUser);
    // Restore the session from the httpOnly refresh cookie on first load.
    void refreshSession().finally(() => setReady(true));
    return () => {
      off();
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const session = await api<{ accessToken: string; user: User }>("/auth/login", {
      method: "POST",
      json: { email, password },
    });
    setSession(session);
    return session.user;
  }, []);

  const register = useCallback<AuthState["register"]>(async (input) => {
    const session = await api<{ accessToken: string; user: User }>("/auth/register", { method: "POST", json: input });
    setSession(session);
    return session.user;
  }, []);

  const logout = useCallback(async () => {
    await api("/auth/logout", { method: "POST" }).catch(() => undefined);
    setSession(null);
    queryClient.clear();
  }, [queryClient]);

  return <AuthContext.Provider value={{ user, ready, login, register, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

export function homeFor(user: User) {
  return user.role === "vendor" ? "/vendor" : user.role === "admin" ? "/admin" : "/bookings";
}
