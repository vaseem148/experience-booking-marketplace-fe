"use client";

import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { StatusBadge } from "@/components/bookings/status-badge";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/states";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { formatAed, formatDate, formatTime, localized } from "@/lib/format";
import type { Booking } from "@/lib/types";

export function VendorBookings() {
  const t = useTranslations("vendor");
  const tb = useTranslations("bookings");
  const locale = useLocale();
  const [date, setDate] = useState("");
  const [status, setStatus] = useState("");
  const qs = new URLSearchParams({ ...(date && { date }), ...(status && { status }) }).toString();
  const query = useQuery({
    queryKey: ["vendor-bookings", qs],
    queryFn: () => api<Booking[]>(`/vendor/bookings?${qs}`),
  });

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="me-auto text-3xl font-bold">{t("bookings")}</h1>
        <Input type="date" className="w-44" value={date} onChange={(e) => setDate(e.target.value)} />
        <select
          className="bg-background h-9 rounded-lg border px-3 text-sm"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">—</option>
          {(["held", "confirmed", "completed", "cancelled", "expired"] as const).map((s) => (
            <option key={s} value={s}>
              {tb(`status_${s}`)}
            </option>
          ))}
        </select>
      </div>
      {query.isPending ? (
        <LoadingBlock />
      ) : query.isError ? (
        <ErrorState onRetry={() => void query.refetch()} />
      ) : query.data.length === 0 ? (
        <EmptyState title={tb("empty")} />
      ) : (
        <div className="bg-card overflow-x-auto rounded-2xl border">
          <table className="w-full text-sm">
            <tbody className="divide-y">
              {query.data.map((b) => (
                <tr key={b.id}>
                  <td className="p-3 font-mono text-xs" dir="ltr">
                    {b.code}
                  </td>
                  <td className="p-3">{localized(b.experience, "title", locale)}</td>
                  <td className="p-3 whitespace-nowrap">
                    {formatDate(b.slot.startsAt, locale)} {formatTime(b.slot.startsAt, locale)}
                  </td>
                  <td className="p-3">
                    {b.customer.name} · {tb("guests", { count: b.guests })}
                  </td>
                  <td className="p-3 whitespace-nowrap">{formatAed(b.totalFils, locale)}</td>
                  <td className="p-3">
                    <StatusBadge status={b.status} />
                    {b.checkedInAt && " ✓"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
