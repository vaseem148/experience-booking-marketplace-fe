"use client";

import { useQuery } from "@tanstack/react-query";
import { ExperienceCard } from "@/components/experience-card";
import { ErrorState, LoadingGrid } from "@/components/states";
import { api } from "@/lib/api";
import type { ExperienceCard as Card, Page } from "@/lib/types";

export function Trending() {
  const query = useQuery({
    queryKey: ["experiences", "trending"],
    queryFn: () => api<Page<Card>>("/experiences?sort=recommended&limit=6"),
  });
  if (query.isPending) return <LoadingGrid />;
  if (query.isError) return <ErrorState onRetry={() => void query.refetch()} />;
  return (
    <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {query.data.items.map((item, i) => (
        <ExperienceCard key={item.id} item={item} index={i} />
      ))}
    </div>
  );
}
