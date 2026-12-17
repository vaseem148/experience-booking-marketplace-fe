"use client";

import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, XCircle } from "lucide-react";
import dynamic from "next/dynamic";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, ApiError } from "@/lib/api";
import { formatDate, formatTime, localized } from "@/lib/format";
import type { Booking } from "@/lib/types";

const Scanner = dynamic(() => import("@yudiel/react-qr-scanner").then((m) => m.Scanner), { ssr: false });

export function CheckIn() {
  const t = useTranslations("vendor");
  const tb = useTranslations("bookings");
  const locale = useLocale();
  const [code, setCode] = useState("");
  const [result, setResult] = useState<{ ok: boolean; title: string; detail?: string } | null>(null);

  const check = useMutation({
    mutationFn: (value: string) => api<Booking>("/vendor/check-in", { method: "POST", json: { code: value } }),
    onSuccess: (b) =>
      setResult({
        ok: true,
        title: t("checkedInOk", { name: b.customer.name, guests: tb("guests", { count: b.guests }) }),
        detail: `${localized(b.experience, "title", locale)} · ${formatDate(b.slot.startsAt, locale)} ${formatTime(b.slot.startsAt, locale)}`,
      }),
    onError: (e) =>
      setResult({
        ok: false,
        title: e instanceof ApiError && e.code === "ALREADY_CHECKED_IN" ? t("alreadyIn") : t("invalid"),
        detail: e instanceof ApiError ? e.message : undefined,
      }),
  });

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="space-y-3">
        <h1 className="text-3xl font-bold">{t("scan")}</h1>
        <div className="aspect-square overflow-hidden rounded-3xl bg-black">
          <Scanner
            onScan={(codes) => {
              const value = codes[0]?.rawValue;
              if (value && !check.isPending) check.mutate(value);
            }}
            paused={check.isPending}
          />
        </div>
      </div>
      <div className="space-y-4">
        <form
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (code.trim()) check.mutate(code.trim());
          }}
        >
          <p className="font-semibold">{t("enterCode")}</p>
          <div className="flex gap-2">
            <Input
              dir="ltr"
              placeholder="RHL-XXXXXX"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
            />
            <Button type="submit" disabled={check.isPending}>
              {t("validate")}
            </Button>
          </div>
        </form>
        {result && (
          <div
            className={`animate-rise flex gap-3 rounded-2xl p-5 ${result.ok ? "bg-teal/10 text-teal" : "bg-destructive/10 text-destructive"}`}
          >
            {result.ok ? <CheckCircle2 className="size-8 shrink-0" /> : <XCircle className="size-8 shrink-0" />}
            <div>
              <p className="text-lg font-bold">{result.title}</p>
              {result.detail && <p className="text-sm opacity-80">{result.detail}</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
