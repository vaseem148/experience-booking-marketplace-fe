"use client";

import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Stat } from "@/components/dashboard-nav";
import { ErrorState, LoadingBlock } from "@/components/states";
import { api } from "@/lib/api";
import { formatAed, formatDate, formatTime, localized } from "@/lib/format";

interface VendorStats {
  kpis: {
    upcomingBookings: number;
    upcomingGuests: number;
    completedBookings: number;
    gross30Fils: number;
    ratingAvg: number;
    reviewCount: number;
  };
  revenueByDay: { date: string; grossFils: number; bookings: number }[];
  occupancyByDay: { date: string; booked: number; capacity: number }[];
  today: {
    slotId: string;
    startsAt: string;
    titleEn: string;
    titleAr: string;
    booked: number;
    capacity: number;
    checkedIn: number;
  }[];
}

export function VendorDashboard() {
  const t = useTranslations("vendor");
  const locale = useLocale();
  const query = useQuery({ queryKey: ["vendor-stats"], queryFn: () => api<VendorStats>("/vendor/stats") });
  if (query.isPending) return <LoadingBlock className="h-96" />;
  if (query.isError) return <ErrorState onRetry={() => void query.refetch()} />;
  const s = query.data;
  const day = (d: string) => formatDate(`${d}T12:00:00+04:00`, locale, { weekday: undefined });
  const revenue = s.revenueByDay.map((r) => ({ label: day(r.date), aed: r.grossFils / 100 }));
  const occupancy = s.occupancyByDay.map((o) => ({
    label: day(o.date),
    pct: o.capacity ? Math.round((o.booked / o.capacity) * 100) : 0,
  }));

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label={t("revenue30")} value={formatAed(s.kpis.gross30Fils, locale, { compact: true })} />
        <Stat label={t("upcomingBookings")} value={s.kpis.upcomingBookings} />
        <Stat label={t("upcomingGuests")} value={s.kpis.upcomingGuests} />
        <Stat label={t("rating")} value={`★ ${s.kpis.ratingAvg.toFixed(1)}`} hint={String(s.kpis.reviewCount)} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="bg-card rounded-2xl border p-5">
          <p className="mb-4 font-semibold">{t("revenue30")}</p>
          <div className="h-64" dir="ltr">
            <ResponsiveContainer>
              <AreaChart data={revenue}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--terracotta)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="var(--terracotta)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={6} />
                <YAxis tick={{ fontSize: 11 }} width={48} />
                <Tooltip formatter={(v) => formatAed(Number(v) * 100, locale)} />
                <Area type="monotone" dataKey="aed" stroke="var(--terracotta)" fill="url(#rev)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-card rounded-2xl border p-5">
          <p className="mb-4 font-semibold">{t("occupancy")}</p>
          <div className="h-64" dir="ltr">
            <ResponsiveContainer>
              <BarChart data={occupancy}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={1} />
                <YAxis unit="%" domain={[0, 100]} tick={{ fontSize: 11 }} width={40} />
                <Tooltip formatter={(v) => `${String(v)}%`} />
                <Bar dataKey="pct" fill="var(--teal)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      <div className="bg-card rounded-2xl border p-5">
        <p className="mb-3 font-semibold">{t("today")}</p>
        {s.today.length === 0 ? (
          <p className="text-muted-foreground text-sm">{t("nothingToday")}</p>
        ) : (
          <ul className="divide-y">
            {s.today.map((d) => (
              <li key={d.slotId} className="flex items-center justify-between py-3 text-sm">
                <span>
                  <span className="font-semibold">{formatTime(d.startsAt, locale)}</span> ·{" "}
                  {localized(d, "title", locale)}
                </span>
                <span className="text-muted-foreground">
                  {d.booked}/{d.capacity} {t("booked")} · {d.checkedIn} {t("checkedInCount")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
