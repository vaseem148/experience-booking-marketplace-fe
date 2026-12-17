"use client";

import { useQuery } from "@tanstack/react-query";
import { Check, Clock, MapPin, Star } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { ExperienceImage } from "@/components/experience-image";
import { ErrorState, LoadingBlock } from "@/components/states";
import { api, ApiError } from "@/lib/api";
import { formatDate, formatDuration, localized } from "@/lib/format";
import type { ExperienceDetail } from "@/lib/types";
import { cn } from "@/lib/utils";
import { BookingPanel } from "./booking-panel";
import { LocationMap } from "./map";

export function ExperienceView({ slug }: { slug: string }) {
  const t = useTranslations("detail");
  const tc = useTranslations("categories");
  const tb = useTranslations("browse");
  const locale = useLocale();
  const [active, setActive] = useState(0);
  const query = useQuery({
    queryKey: ["experience", slug],
    queryFn: () => api<ExperienceDetail>(`/experiences/by-slug/${encodeURIComponent(slug)}`),
  });

  if (query.isPending) return <LoadingBlock className="h-[60vh]" />;
  if (query.isError) {
    const notFound = query.error instanceof ApiError && query.error.status === 404;
    return (
      <ErrorState message={notFound ? "404" : undefined} onRetry={notFound ? undefined : () => void query.refetch()} />
    );
  }
  const e = query.data;
  const title = localized(e, "title", locale);
  const images = e.images.length ? e.images : [null];
  const inclusions = locale === "ar" ? e.inclusionsAr : e.inclusionsEn;
  const maxCount = Math.max(1, ...e.ratingDistribution.map((d) => d.count));

  return (
    <div className="animate-rise">
      <p className="text-terracotta text-sm font-semibold">{tc(e.category)}</p>
      <h1 className="mt-1 text-4xl font-bold sm:text-5xl">{title}</h1>
      <p className="text-muted-foreground mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <span className="flex items-center gap-1">
          <Star className="fill-terracotta text-terracotta size-4" /> {e.ratingAvg.toFixed(1)} ·{" "}
          {tb("reviews", { count: e.reviewCount })}
        </span>
        <span>{t("by", { vendor: e.vendor.name })}</span>
        <span className="flex items-center gap-1">
          <MapPin className="size-4" />
          {localized(e, "meetingPointName", locale) || e.meetingPointName}
        </span>
      </p>

      <div className="mt-6 grid gap-3 md:grid-cols-[2fr_1fr]">
        <ExperienceImage
          src={images[active]}
          alt={title}
          priority
          sizes="(max-width: 768px) 100vw, 66vw"
          className="aspect-[16/10] rounded-3xl"
        />
        <div className="grid grid-cols-3 gap-3 md:grid-cols-1">
          {images.slice(0, 3).map((img, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={cn(
                "overflow-hidden rounded-2xl ring-offset-2 transition",
                active === i && "ring-terracotta ring-2",
              )}
            >
              <ExperienceImage src={img} alt="" sizes="20vw" className="aspect-[16/10] md:aspect-[16/9]" />
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-10">
          <section>
            <div className="flex gap-6 text-sm">
              <span className="flex items-center gap-2">
                <Clock className="text-teal size-4" />
                {t("duration")}: {formatDuration(e.durationMinutes, locale)}
              </span>
            </div>
            <h2 className="mt-6 text-2xl font-bold">{t("about")}</h2>
            <p className="text-foreground/85 mt-3 leading-relaxed whitespace-pre-line">
              {localized(e, "description", locale)}
            </p>
          </section>
          {inclusions.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold">{t("included")}</h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {inclusions.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="text-teal mt-0.5 size-4 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section>
            <h2 className="text-2xl font-bold">{t("meetingPoint")}</h2>
            <p className="text-muted-foreground mt-1 mb-3">
              {localized(e, "meetingPointName", locale) || e.meetingPointName}
            </p>
            <LocationMap lat={e.latitude} lng={e.longitude} label={title} />
          </section>
          <section>
            <h2 className="text-2xl font-bold">{t("reviews")}</h2>
            <div className="mt-4 grid gap-8 md:grid-cols-[200px_1fr]">
              <div className="space-y-1">
                {e.ratingDistribution.map((d) => (
                  <div key={d.rating} className="flex items-center gap-2 text-sm">
                    <span className="w-3">{d.rating}</span>
                    <div className="bg-muted h-2 flex-1 overflow-hidden rounded-full">
                      <div className="bg-terracotta h-full" style={{ width: `${(d.count / maxCount) * 100}%` }} />
                    </div>
                    <span className="text-muted-foreground w-8 text-end">{d.count}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-5">
                {e.reviews.length === 0 && <p className="text-muted-foreground">{t("noReviews")}</p>}
                {e.reviews.map((r) => (
                  <article key={r.id} className="border-b pb-4">
                    <p className="flex items-center gap-2 text-sm font-semibold">
                      {r.authorName}
                      <span className="flex">
                        {Array.from({ length: r.rating }, (_, i) => (
                          <Star key={i} className="fill-terracotta text-terracotta size-3.5" />
                        ))}
                      </span>
                      <span className="text-muted-foreground font-normal">
                        {formatDate(r.createdAt, locale, { weekday: undefined, year: "numeric" })}
                      </span>
                    </p>
                    <p className="text-foreground/85 mt-1">{r.comment}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        </div>
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <BookingPanel experience={e} />
        </aside>
      </div>
    </div>
  );
}
