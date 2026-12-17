"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { CreditCard, Loader2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { ErrorState, LoadingBlock } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRouter } from "@/i18n/navigation";
import { api, ApiError } from "@/lib/api";
import { formatAed } from "@/lib/format";
import type { Booking } from "@/lib/types";
import { BookingSummary } from "./booking-summary";
import { useCountdown } from "./countdown";

export function MockPayView({ id }: { id: string }) {
  const t = useTranslations("checkout");
  const locale = useLocale();
  const router = useRouter();
  const query = useQuery({ queryKey: ["booking", id], queryFn: () => api<Booking>(`/bookings/${id}`) });
  const countdown = useCountdown(query.data?.expiresAt ?? null);
  const pay = useMutation({
    mutationFn: () => api<Booking>(`/payments/mock/${id}/confirm`, { method: "POST" }),
    onSuccess: () => {
      toast.success(t("paid"));
      router.replace(`/bookings/${id}?paid=1`);
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : String(e)),
  });

  if (query.isPending) return <LoadingBlock className="h-96" />;
  if (query.isError) return <ErrorState onRetry={() => void query.refetch()} />;

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_380px]">
      <form
        className="bg-card space-y-5 rounded-3xl border p-6"
        onSubmit={(e) => {
          e.preventDefault();
          pay.mutate();
        }}
      >
        <h1 className="flex items-center gap-3 text-3xl font-bold">
          <CreditCard className="text-terracotta" /> {t("mockTitle")}
        </h1>
        <p className="bg-muted text-muted-foreground rounded-xl p-3 text-sm">{t("mockNote")}</p>
        <label className="block space-y-1 text-sm">
          <span>{t("card")}</span>
          <Input dir="ltr" defaultValue="4242 4242 4242 4242" readOnly />
        </label>
        <div className="grid grid-cols-2 gap-3" dir="ltr">
          <Input defaultValue="12 / 34" readOnly />
          <Input defaultValue="123" readOnly />
        </div>
        <p className="text-muted-foreground font-mono text-sm" dir="ltr">
          ⏱ {countdown.label}
        </p>
        <Button
          type="submit"
          size="lg"
          className="h-12 w-full rounded-full text-base"
          disabled={pay.isPending || query.data.status !== "held"}
        >
          {pay.isPending ? <Loader2 className="animate-spin" /> : null} {t("payNow")} ·{" "}
          {formatAed(query.data.totalFils, locale)}
        </Button>
      </form>
      <BookingSummary booking={query.data} />
    </div>
  );
}
