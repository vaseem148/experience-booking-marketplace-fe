"use client";

import { Clock, Star } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { formatAed, formatDate, formatDuration, localized } from "@/lib/format";
import type { ExperienceCard as Card } from "@/lib/types";
import { ExperienceImage } from "./experience-image";

export function ExperienceCard({ item, index = 0 }: { item: Card; index?: number }) {
  const locale = useLocale();
  const t = useTranslations("browse");
  const tc = useTranslations("categories");
  const title = localized(item, "title", locale);

  return (
    <Link
      href={`/experiences/${item.slug}`}
      className="group animate-rise block"
      style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
    >
      <div className="relative">
        <ExperienceImage
          src={item.image}
          alt={title}
          className="aspect-[4/3] rounded-2xl transition-transform duration-500 group-hover:scale-[1.02]"
        />
        <span className="bg-background/90 absolute start-3 top-3 rounded-full px-3 py-1 text-xs font-medium backdrop-blur">
          {tc(item.category)}
        </span>
      </div>
      <div className="mt-3 space-y-1">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-2 text-lg leading-snug font-semibold">{title}</h3>
          <span className="flex shrink-0 items-center gap-1 text-sm">
            <Star className="fill-terracotta text-terracotta size-4" />
            {item.reviewCount ? item.ratingAvg.toFixed(1) : "—"}
          </span>
        </div>
        <p className="text-muted-foreground flex items-center gap-2 text-sm">
          <Clock className="size-3.5" /> {formatDuration(item.durationMinutes, locale)} · {item.vendorName}
        </p>
        <p className="text-muted-foreground text-sm">
          {item.nextAvailableAt ? t("nextAvailable", { date: formatDate(item.nextAvailableAt, locale) }) : t("soldOut")}
        </p>
        <p className="pt-1">
          <span className="text-muted-foreground text-sm">{t("from")} </span>
          <span className="font-semibold">{formatAed(item.priceFils, locale)}</span>
          <span className="text-muted-foreground text-sm">
            {" "}
            {item.bookingMode === "private" ? t("perGroup") : t("perGuest")}
          </span>
        </p>
      </div>
    </Link>
  );
}
