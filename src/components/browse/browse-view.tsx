"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { ExperienceCard } from "@/components/experience-card";
import { EmptyState, ErrorState, LoadingGrid } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePathname, useRouter } from "@/i18n/navigation";
import { api } from "@/lib/api";
import { dubaiDate } from "@/lib/format";
import { CATEGORIES, type ExperienceCard as Card, type Page } from "@/lib/types";
import { cn } from "@/lib/utils";

const SORTS = ["recommended", "price_asc", "price_desc", "rating", "newest"] as const;

export function BrowseView() {
  const t = useTranslations("browse");
  const tc = useTranslations("categories");
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState(params.get("q") ?? "");

  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    if (!("page" in patch)) next.delete("page");
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };

  // Debounced free-text search.
  useEffect(() => {
    const id = setTimeout(() => {
      if ((params.get("q") ?? "") !== q) set({ q: q || null });
    }, 350);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const queryString = params.toString();
  const query = useQuery({
    queryKey: ["experiences", queryString],
    queryFn: () => api<Page<Card>>(`/experiences?limit=12&${queryString}`),
    placeholderData: keepPreviousData,
  });
  const category = params.get("category");
  const page = Number(params.get("page") ?? 1);
  const pages = query.data ? Math.max(1, Math.ceil(query.data.total / query.data.limit)) : 1;

  return (
    <div>
      <h1 className="text-4xl font-bold">{t("title")}</h1>
      <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
        {[null, ...CATEGORIES].map((c) => (
          <button
            key={c ?? "all"}
            onClick={() => set({ category: c })}
            className={cn(
              "shrink-0 rounded-full border px-4 py-1.5 text-sm transition-colors",
              category === c ? "border-terracotta bg-terracotta text-white" : "bg-card hover:border-terracotta",
            )}
          >
            {c ? tc(c) : t("all")}
          </button>
        ))}
      </div>

      <div className="bg-card mt-4 grid gap-3 rounded-2xl border p-4 sm:grid-cols-2 lg:grid-cols-6">
        <Input className="lg:col-span-2" placeholder={t("search")} value={q} onChange={(e) => setQ(e.target.value)} />
        <Input
          type="date"
          aria-label={t("date")}
          min={dubaiDate(new Date())}
          value={params.get("date") ?? ""}
          onChange={(e) => set({ date: e.target.value || null })}
        />
        <Input
          type="number"
          min={1}
          max={60}
          placeholder={t("guests")}
          value={params.get("guests") ?? ""}
          onChange={(e) => set({ guests: e.target.value || null })}
        />
        <div className="flex gap-2">
          <Input
            type="number"
            min={0}
            placeholder={t("minPrice")}
            defaultValue={params.get("minPrice") ?? ""}
            onBlur={(e) => set({ minPrice: e.target.value || null })}
          />
          <Input
            type="number"
            min={0}
            placeholder={t("maxPrice")}
            defaultValue={params.get("maxPrice") ?? ""}
            onBlur={(e) => set({ maxPrice: e.target.value || null })}
          />
        </div>
        <select
          aria-label={t("sort")}
          className="bg-background h-9 rounded-lg border px-3 text-sm"
          value={params.get("sort") ?? "recommended"}
          onChange={(e) => set({ sort: e.target.value })}
        >
          {SORTS.map((s) => (
            <option key={s} value={s}>
              {t(`sort_${s}`)}
            </option>
          ))}
        </select>
      </div>

      <div className="text-muted-foreground mt-6 flex items-center justify-between text-sm">
        <span className="flex items-center gap-2">
          <SlidersHorizontal className="size-4" />
          {query.data ? t("results", { count: query.data.total }) : "…"}
        </span>
        {queryString && (
          <button
            className="text-terracotta font-medium"
            onClick={() => {
              setQ("");
              router.replace(pathname);
            }}
          >
            {t("reset")}
          </button>
        )}
      </div>

      <div className="mt-6">
        {query.isPending ? (
          <LoadingGrid />
        ) : query.isError ? (
          <ErrorState onRetry={() => void query.refetch()} />
        ) : query.data.items.length === 0 ? (
          <EmptyState title={t("empty")} />
        ) : (
          <div
            className={cn(
              "grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3",
              query.isFetching && "opacity-60 transition-opacity",
            )}
          >
            {query.data.items.map((item, i) => (
              <ExperienceCard key={item.id} item={item} index={i} />
            ))}
          </div>
        )}
      </div>

      {pages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-3">
          <Button variant="outline" disabled={page <= 1} onClick={() => set({ page: String(page - 1) })}>
            {t("prev")}
          </Button>
          <span className="text-sm">
            {page} / {pages}
          </span>
          <Button variant="outline" disabled={page >= pages} onClick={() => set({ page: String(page + 1) })}>
            {t("next")}
          </Button>
        </div>
      )}
    </div>
  );
}
