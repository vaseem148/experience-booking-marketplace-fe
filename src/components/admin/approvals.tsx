"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { ExperienceImage } from "@/components/experience-image";
import { LoadingBlock } from "@/components/states";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { formatAed, localized } from "@/lib/format";

interface VendorRow {
  id: string;
  name: string;
  ownerName: string;
  ownerEmail: string;
  status: string;
}
interface ExperienceRow {
  id: string;
  titleEn: string;
  titleAr: string;
  image: string | null;
  vendorName: string;
  priceFils: number;
}

export function Approvals() {
  const t = useTranslations("admin");
  const locale = useLocale();
  const queryClient = useQueryClient();
  const vendors = useQuery({
    queryKey: ["admin-vendors"],
    queryFn: () => api<VendorRow[]>("/admin/vendors?status=pending"),
  });
  const experiences = useQuery({
    queryKey: ["admin-experiences"],
    queryFn: () => api<ExperienceRow[]>("/admin/experiences?status=pending"),
  });
  const done = () =>
    void queryClient.invalidateQueries({ predicate: (q) => String(q.queryKey[0]).startsWith("admin") });
  const vendorStatus = useMutation({
    mutationFn: (v: { id: string; status: string }) =>
      api(`/admin/vendors/${v.id}/status`, { method: "PATCH", json: { status: v.status } }),
    onSuccess: done,
  });
  const expStatus = useMutation({
    mutationFn: (v: { id: string; status: string }) =>
      api(`/admin/experiences/${v.id}/status`, { method: "PATCH", json: { status: v.status } }),
    onSuccess: done,
  });

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <section className="space-y-3">
        <h2 className="text-xl font-bold">{t("pendingVendors")}</h2>
        {vendors.isPending ? (
          <LoadingBlock className="h-32" />
        ) : vendors.data?.length === 0 ? (
          <p className="text-muted-foreground">{t("none")}</p>
        ) : (
          vendors.data?.map((v) => (
            <div key={v.id} className="bg-card flex items-center justify-between gap-3 rounded-2xl border p-4">
              <div>
                <p className="font-semibold">{v.name}</p>
                <p className="text-muted-foreground text-sm">
                  {v.ownerName} · {v.ownerEmail}
                </p>
              </div>
              <Button size="sm" onClick={() => vendorStatus.mutate({ id: v.id, status: "approved" })}>
                {t("approve")}
              </Button>
            </div>
          ))
        )}
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-bold">{t("pendingExperiences")}</h2>
        {experiences.isPending ? (
          <LoadingBlock className="h-32" />
        ) : experiences.data?.length === 0 ? (
          <p className="text-muted-foreground">{t("none")}</p>
        ) : (
          experiences.data?.map((e) => (
            <div key={e.id} className="bg-card flex items-center gap-3 rounded-2xl border p-3">
              <ExperienceImage src={e.image} alt="" sizes="80px" className="size-16 shrink-0 rounded-xl" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{localized(e, "title", locale)}</p>
                <p className="text-muted-foreground text-sm">
                  {e.vendorName} · {formatAed(e.priceFils, locale)}
                </p>
              </div>
              <Button size="sm" onClick={() => expStatus.mutate({ id: e.id, status: "approved" })}>
                {t("approve")}
              </Button>
              <Button size="sm" variant="outline" onClick={() => expStatus.mutate({ id: e.id, status: "rejected" })}>
                {t("reject")}
              </Button>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
