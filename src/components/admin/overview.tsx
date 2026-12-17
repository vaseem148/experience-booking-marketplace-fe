"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { Stat } from "@/components/dashboard-nav";
import { ErrorState, LoadingBlock } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { formatAed, localized } from "@/lib/format";
import type { Category } from "@/lib/types";

interface AdminStats {
  kpis: {
    gmvFils: number;
    paidBookings: number;
    platformRevenueFils: number;
    customers: number;
    approvedVendors: number;
    pendingVendors: number;
    liveExperiences: number;
    pendingExperiences: number;
    pendingPayouts: number;
    pendingPayoutsFils: number;
  };
  revenueByMonth: { month: string; gmvFils: number; bookings: number }[];
  gmvByCategory: { category: Category; gmvFils: number }[];
  topExperiences: {
    id: string;
    titleEn: string;
    titleAr: string;
    vendorName: string;
    gmvFils: number;
    bookings: number;
  }[];
}
const COLORS = [
  "var(--terracotta)",
  "var(--teal)",
  "var(--dune)",
  "oklch(0.55 0.1 150)",
  "oklch(0.45 0.05 60)",
  "oklch(0.7 0.1 20)",
  "oklch(0.5 0.08 250)",
  "oklch(0.8 0.05 90)",
];

export function AdminOverview() {
  const t = useTranslations("admin");
  const tc = useTranslations("categories");
  const locale = useLocale();
  const queryClient = useQueryClient();
  const stats = useQuery({ queryKey: ["admin-stats"], queryFn: () => api<AdminStats>("/admin/stats") });
  const settings = useQuery({
    queryKey: ["admin-settings"],
    queryFn: () => api<{ commissionBps: number }>("/admin/settings"),
  });
  const [pct, setPct] = useState<string | null>(null);
  const update = useMutation({
    mutationFn: () => api("/admin/settings", { method: "PUT", json: { commissionBps: Math.round(Number(pct) * 100) } }),
    onSuccess: () => {
      toast.success("✓");
      void queryClient.invalidateQueries({ queryKey: ["admin-settings"] });
    },
  });

  if (stats.isPending) return <LoadingBlock />;
  if (stats.isError) return <ErrorState onRetry={() => void stats.refetch()} />;
  const s = stats.data;
  const aed = (f: number) => formatAed(f, locale, { compact: true });

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label={t("gmv")} value={aed(s.kpis.gmvFils)} />
        <Stat label={t("revenue")} value={aed(s.kpis.platformRevenueFils)} />
        <Stat label={t("paidBookings")} value={s.kpis.paidBookings} />
        <Stat label={t("customers")} value={s.kpis.customers} />
      </div>
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="bg-card rounded-2xl border p-5">
          <p className="mb-4 font-semibold">{t("byMonth")}</p>
          <div className="h-64" dir="ltr">
            <ResponsiveContainer>
              <BarChart data={s.revenueByMonth.map((m) => ({ month: m.month, aed: m.gmvFils / 100 }))}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} width={60} />
                <Tooltip formatter={(v) => formatAed(Number(v) * 100, locale)} />
                <Bar dataKey="aed" fill="var(--terracotta)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-card rounded-2xl border p-5">
          <p className="mb-4 font-semibold">{t("byCategory")}</p>
          <div className="h-64" dir="ltr">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={s.gmvByCategory.map((c) => ({ name: tc(c.category), value: c.gmvFils / 100 }))}
                  dataKey="value"
                  innerRadius={50}
                  outerRadius={90}
                >
                  {s.gmvByCategory.map((c, i) => (
                    <Cell key={c.category} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatAed(Number(v) * 100, locale)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="bg-card rounded-2xl border p-5">
          <p className="mb-3 font-semibold">{t("top")}</p>
          <ul className="divide-y text-sm">
            {s.topExperiences.map((e) => (
              <li key={e.id} className="flex justify-between py-2">
                <span>
                  {localized(e, "title", locale)} · <span className="text-muted-foreground">{e.vendorName}</span>
                </span>
                <span className="font-semibold">{aed(e.gmvFils)}</span>
              </li>
            ))}
          </ul>
        </div>
        <form
          className="bg-card space-y-3 rounded-2xl border p-5"
          onSubmit={(e) => {
            e.preventDefault();
            update.mutate();
          }}
        >
          <p className="font-semibold">{t("commission")}</p>
          <div className="flex gap-2">
            <Input
              type="number"
              step="0.5"
              min={0}
              max={50}
              className="max-w-32"
              value={pct ?? (settings.data ? settings.data.commissionBps / 100 : "")}
              onChange={(e) => setPct(e.target.value)}
            />
            <Button type="submit" disabled={pct === null || update.isPending}>
              {t("update")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
