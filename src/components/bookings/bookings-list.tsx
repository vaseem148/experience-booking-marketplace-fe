"use client";

import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { ExperienceImage } from "@/components/experience-image";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/states";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { api } from "@/lib/api";
import { formatAed, formatDate, formatTime, localized } from "@/lib/format";
import type { Booking } from "@/lib/types";
import { cn } from "@/lib/utils";
import { StatusBadge } from "./status-badge";

export function BookingsList() {
  const t = useTranslations("bookings");
  const locale = useLocale();
  const [scope, setScope] = useState<"upcoming" | "past">("upcoming");
  const query = useQuery({
    queryKey: ["bookings", scope],
    queryFn: () => api<Booking[]>(`/bookings/me?scope=${scope}`),
  });

  return (
    <div>
      <h1 className="text-4xl font-bold">{t("title")}</h1>
      <div className="bg-card mt-6 inline-flex rounded-full border p-1">
        {(["upcoming", "past"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setScope(s)}
            className={cn("rounded-full px-5 py-1.5 text-sm", scope === s && "bg-terracotta text-white")}
          >
            {t(s)}
          </button>
        ))}
      </div>
      <div className="mt-6 space-y-4">
        {query.isPending ? (
          <LoadingBlock className="h-40" />
        ) : query.isError ? (
          <ErrorState onRetry={() => void query.refetch()} />
        ) : query.data.length === 0 ? (
          <EmptyState
            title={t("empty")}
            action={
              <Link href="/experiences" className={buttonVariants()}>
                {t("explore")}
              </Link>
            }
          />
        ) : (
          query.data.map((b) => (
            <Link
              key={b.id}
              href={b.status === "held" ? `/checkout/${b.id}` : `/bookings/${b.id}`}
              className="bg-card flex gap-4 rounded-2xl border p-3 transition hover:shadow-md"
            >
              <ExperienceImage
                src={b.experience.image}
                alt=""
                sizes="160px"
                className="aspect-[4/3] w-28 shrink-0 rounded-xl sm:w-40"
              />
              <div className="min-w-0 flex-1 space-y-1 py-1">
                <div className="flex items-center gap-2">
                  <StatusBadge status={b.status} />
                  <span className="text-muted-foreground font-mono text-xs">{b.code}</span>
                </div>
                <p className="truncate font-semibold">{localized(b.experience, "title", locale)}</p>
                <p className="text-muted-foreground text-sm">
                  {formatDate(b.slot.startsAt, locale)} · {formatTime(b.slot.startsAt, locale)} ·{" "}
                  {t("guests", { count: b.guests })}
                </p>
                <p className="text-sm font-semibold">{formatAed(b.totalFils, locale)}</p>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
