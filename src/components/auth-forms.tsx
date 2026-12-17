"use client";

import { Loader2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useRouter } from "@/i18n/navigation";
import { ApiError } from "@/lib/api";
import type { User } from "@/lib/types";
import { homeFor, useAuth } from "./auth";

const DEMO = [
  { key: "demoCustomer", email: "customer@rihla.demo" },
  { key: "demoVendor", email: "vendor@rihla.demo" },
  { key: "demoAdmin", email: "admin@rihla.demo" },
] as const;

function useAfterAuth() {
  const router = useRouter();
  const params = useSearchParams();
  return (user: User) => {
    const next = params.get("next");
    router.replace(next && next.startsWith("/") && !next.startsWith("//") ? next : homeFor(user));
  };
}

const toastError = (e: unknown) => toast.error(e instanceof ApiError ? e.message : String(e));

export function LoginForm() {
  const t = useTranslations("auth");
  const { login } = useAuth();
  const done = useAfterAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  const run = async (key: string, e: string, p: string) => {
    setBusy(key);
    try {
      done(await login(e, p));
    } catch (error) {
      toastError(error);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-4xl font-bold">{t("loginTitle")}</h1>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          void run("form", email, password);
        }}
      >
        <div className="space-y-1.5">
          <Label htmlFor="email">{t("email")}</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">{t("password")}</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <Button type="submit" className="h-11 w-full" disabled={busy !== null}>
          {busy === "form" && <Loader2 className="animate-spin" />}
          {t("submitLogin")}
        </Button>
      </form>
      <div className="bg-sand/50 rounded-2xl border border-dashed p-4">
        <p className="mb-3 text-sm font-semibold">{t("demo")}</p>
        <div className="grid grid-cols-3 gap-2">
          {DEMO.map((d) => (
            <Button
              key={d.key}
              variant="outline"
              disabled={busy !== null}
              onClick={() => void run(d.key, d.email, "Demo@123")}
            >
              {busy === d.key && <Loader2 className="animate-spin" />}
              {t(d.key)}
            </Button>
          ))}
        </div>
      </div>
      <p className="text-muted-foreground text-sm">
        {t("noAccount")}{" "}
        <Link href="/register" className="text-terracotta font-semibold">
          {t("submitRegister")}
        </Link>
      </p>
    </div>
  );
}

export function RegisterForm() {
  const t = useTranslations("auth");
  const { register } = useAuth();
  const done = useAfterAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", companyName: "" });
  const [vendor, setVendor] = useState(false);
  const [busy, setBusy] = useState(false);
  const update = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value });

  return (
    <div className="space-y-6">
      <h1 className="text-4xl font-bold">{t("registerTitle")}</h1>
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          try {
            done(
              await register({
                name: form.name,
                email: form.email,
                password: form.password,
                ...(vendor ? { role: "vendor", companyName: form.companyName } : {}),
              }),
            );
          } catch (error) {
            toastError(error);
          } finally {
            setBusy(false);
          }
        }}
      >
        <div className="space-y-1.5">
          <Label htmlFor="name">{t("name")}</Label>
          <Input id="name" required minLength={2} value={form.name} onChange={update("name")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">{t("email")}</Label>
          <Input id="email" type="email" required value={form.email} onChange={update("email")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">{t("password")}</Label>
          <Input
            id="password"
            type="password"
            required
            minLength={8}
            value={form.password}
            onChange={update("password")}
          />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={vendor} onChange={(e) => setVendor(e.target.checked)} /> {t("asVendor")}
        </label>
        {vendor && (
          <div className="space-y-1.5">
            <Label htmlFor="company">{t("company")}</Label>
            <Input id="company" required minLength={2} value={form.companyName} onChange={update("companyName")} />
          </div>
        )}
        <Button type="submit" className="h-11 w-full" disabled={busy}>
          {busy && <Loader2 className="animate-spin" />}
          {t("submitRegister")}
        </Button>
      </form>
      <p className="text-muted-foreground text-sm">
        {t("haveAccount")}{" "}
        <Link href="/login" className="text-terracotta font-semibold">
          {t("submitLogin")}
        </Link>
      </p>
    </div>
  );
}
