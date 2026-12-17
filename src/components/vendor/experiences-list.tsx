"use client";

import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { ExperienceImage } from "@/components/experience-image";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/states";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { api } from "@/lib/api";
import { formatAed, localized } from "@/lib/format";

interface Row {
  id: string;
  slug: string;
  titleEn: string;
  titleAr: string;
  status: string;
  image: string | null;
  priceFils: number;
  ratingAvg: number;
  reviewCount: number;
  upcomingBookedUnits: number;
  upcomingCapacity: number;
}

export function VendorExperiences() {
  const t = useTranslations("vendor");
  const locale = useLocale();
  const query = useQuery({ queryKey: ["vendor-experiences"], queryFn: () => api<Row[]>("/vendor/experiences") });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">{t("experiences")}</h1>
        <Link href="/vendor/experiences/new" className={buttonVariants()}>
          <Plus /> {t("new")}
        </Link>
      </div>
      {query.isPending ? (
        <LoadingBlock />
      ) : query.isError ? (
        <ErrorState onRetry={() => void query.refetch()} />
      ) : query.data.length === 0 ? (
        <EmptyState title={t("new")} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {query.data.map((e) => (
            <div key={e.id} className="bg-card flex gap-4 rounded-2xl border p-3">
              <ExperienceImage src={e.image} alt="" sizes="140px" className="aspect-square w-28 shrink-0 rounded-xl" />
              <div className="min-w-0 flex-1 space-y-1">
                <Badge variant={e.status === "approved" ? "default" : "secondary"}>{t(`status_${e.status}`)}</Badge>
                <p className="truncate font-semibold">{localized(e, "title", locale)}</p>
                <p className="text-muted-foreground text-sm">
                  {formatAed(e.priceFils, locale)} · ★ {e.ratingAvg.toFixed(1)} · {e.upcomingBookedUnits}/
                  {e.upcomingCapacity} {t("booked")}
                </p>
                <div className="flex gap-2 pt-1">
                  <Link href={`/vendor/experiences/${e.id}`} className={buttonVariants({ size: "sm" })}>
                    {t("manage")}
                  </Link>
                  <Link
                    href={`/vendor/experiences/${e.id}/edit`}
                    className={buttonVariants({ size: "sm", variant: "outline" })}
                  >
                    {t("edit")}
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
