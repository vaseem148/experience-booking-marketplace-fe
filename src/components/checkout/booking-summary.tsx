"use client";

import { useLocale, useTranslations } from "next-intl";
import { ExperienceImage } from "@/components/experience-image";
import { formatAed, formatDate, formatTime, localized } from "@/lib/format";
import type { Booking } from "@/lib/types";

export function BookingSummary({ booking }: { booking: Booking }) {
  const t = useTranslations("checkout");
  const tb = useTranslations("bookings");
  const locale = useLocale();
  return (
    <div className="bg-card overflow-hidden rounded-3xl border">
      <ExperienceImage src={booking.experience.image} alt="" className="aspect-[16/8]" />
      <div className="space-y-2 p-5 text-sm">
        <h2 className="text-xl font-bold">{localized(booking.experience, "title", locale)}</h2>
        <div className="flex justify-between">
          <span className="text-muted-foreground">{t("date")}</span>
          <span>
            {formatDate(booking.slot.startsAt, locale)} · {formatTime(booking.slot.startsAt, locale)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">{t("guests")}</span>
          <span>{tb("guests", { count: booking.guests })}</span>
        </div>
        <div className="flex justify-between border-t pt-2 text-base font-bold">
          <span>{t("total")}</span>
          <span>{formatAed(booking.totalFils, locale)}</span>
        </div>
        <p className="text-muted-foreground font-mono text-xs">{booking.code}</p>
      </div>
    </div>
  );
}
