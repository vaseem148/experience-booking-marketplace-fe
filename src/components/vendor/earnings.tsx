"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Stat } from "@/components/dashboard-nav";
import { ErrorState, LoadingBlock } from "@/components/states";
import { Button } from "@/components/ui/button";
import { api, ApiError } from "@/lib/api";
import { formatAed, formatDate } from "@/lib/format";

interface Summary {
  pendingFils: number;
  availableFils: number;
  paidOutFils: number;
  commissionBps: number;
  minPayoutFils: number;
  lifetime: { grossFils: number; commissionFils: number; netFils: number };
}
interface Entry {
  id: string;
  type: string;
  bucket: string;
  amountFils: number;
  createdAt: string;
  bookingCode: string | null;
}
interface Payout {
  id: string;
  amountFils: number;
  status: string;
  requestedAt: string;
  reference: string | null;
}

export function Earnings() {
  const t = useTranslations("vendor");
  const locale = useLocale();
  const queryClient = useQueryClient();
  const summary = useQuery({
    queryKey: ["finance", "summary"],
    queryFn: () => api<Summary>("/vendor/finance/summary"),
  });
  const ledger = useQuery({ queryKey: ["finance", "ledger"], queryFn: () => api<Entry[]>("/vendor/finance/ledger") });
  const payouts = useQuery({
    queryKey: ["finance", "payouts"],
    queryFn: () => api<Payout[]>("/vendor/finance/payouts"),
  });
  const request = useMutation({
    mutationFn: () => api("/vendor/finance/payouts", { method: "POST", json: {} }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["finance"] }),
    onError: (e) => toast.error(e instanceof ApiError ? e.message : String(e)),
  });

  if (summary.isPending) return <LoadingBlock />;
  if (summary.isError) return <ErrorState onRetry={() => void summary.refetch()} />;
  const s = summary.data;

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat
          label={t("pending")}
          value={formatAed(s.pendingFils, locale)}
          hint={t("commission", { pct: s.commissionBps / 100 })}
        />
        <Stat
          label={t("available")}
          value={formatAed(s.availableFils, locale)}
          hint={t("minPayout", { amount: formatAed(s.minPayoutFils, locale) })}
        />
        <Stat label={t("paidOut")} value={formatAed(s.paidOutFils, locale)} />
      </div>
      <Button
        size="lg"
        disabled={s.availableFils < s.minPayoutFils || request.isPending}
        onClick={() => request.mutate()}
      >
        {t("requestPayout")} · {formatAed(s.availableFils, locale)}
      </Button>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="bg-card rounded-2xl border p-5">
          <p className="mb-3 font-semibold">{t("payouts")}</p>
          <ul className="divide-y text-sm">
            {payouts.data?.map((p) => (
              <li key={p.id} className="flex justify-between py-2">
                <span>
                  {formatDate(p.requestedAt, locale)} · {p.status}
                </span>
                <span className="font-semibold">{formatAed(p.amountFils, locale)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-card rounded-2xl border p-5">
          <p className="mb-3 font-semibold">{t("ledger")}</p>
          <ul className="max-h-96 divide-y overflow-y-auto text-sm">
            {ledger.data?.map((e) => (
              <li key={e.id} className="flex justify-between gap-2 py-2">
                <span className="text-muted-foreground">
                  {formatDate(e.createdAt, locale)} · {e.type} · {e.bucket}{" "}
                  {e.bookingCode && (
                    <span className="font-mono" dir="ltr">
                      {e.bookingCode}
                    </span>
                  )}
                </span>
                <span className={e.amountFils < 0 ? "text-destructive" : "text-teal"} dir="ltr">
                  {formatAed(e.amountFils, locale)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
