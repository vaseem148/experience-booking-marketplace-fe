"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Timer } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect } from "react";
import { toast } from "sonner";
import { ErrorState, LoadingBlock } from "@/components/states";
import { Button, buttonVariants } from "@/components/ui/button";
import { Link, useRouter } from "@/i18n/navigation";
import { api, ApiError } from "@/lib/api";
import { formatAed } from "@/lib/format";
import type { Booking } from "@/lib/types";
import { BookingSummary } from "./booking-summary";
import { useCountdown } from "./countdown";

export function CheckoutView({ id }: { id: string }) {
  const t = useTranslations("checkout");
  const locale = useLocale();
  const router = useRouter();
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["booking", id], queryFn: () => api<Booking>(`/bookings/${id}`) });
  const booking = query.data;
  const countdown = useCountdown(booking?.status === "held" ? booking.expiresAt : null);
  const expired = booking?.status === "expired" || (booking?.status === "held" && countdown.ms === 0);

  useEffect(() => {
    if (booking && (booking.status === "confirmed" || booking.status === "completed"))
      router.replace(`/bookings/${id}`);
  }, [booking, id, router]);

  const checkout = useMutation({
    mutationFn: () =>
      api<{ provider: string; url: string }>("/payments/checkout", { method: "POST", json: { bookingId: id, locale } }),
    onSuccess: ({ url }) => window.location.assign(url),
    onError: (e) => toast.error(e instanceof ApiError ? e.message : String(e)),
  });
  const release = useMutation({
    mutationFn: () => api<Booking>(`/bookings/${id}/cancel`, { method: "POST" }),
    onSuccess: (b) => {
      void queryClient.invalidateQueries({ queryKey: ["slots"] });
      router.replace(`/experiences/${b.experience.slug}`);
    },
  });

  if (query.isPending) return <LoadingBlock className="h-96" />;
  if (query.isError || !booking) return <ErrorState onRetry={() => void query.refetch()} />;

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_380px]">
      <div>
        <h1 className="text-4xl font-bold">{t("title")}</h1>
        {expired ? (
          <div className="border-destructive/30 bg-destructive/5 mt-6 rounded-2xl border p-6">
            <p>{t("expired")}</p>
            <Link href={`/experiences/${booking.experience.slug}`} className={buttonVariants({ className: "mt-4" })}>
              {t("pickAgain")}
            </Link>
          </div>
        ) : (
          <>
            <div className="bg-teal-deep mt-6 flex items-center gap-4 rounded-2xl p-6 text-white">
              <Timer className="text-dune size-8" />
              <div>
                <p className="text-sm opacity-80">{t("held")}</p>
                <p className="font-mono text-4xl font-bold tabular-nums" dir="ltr">
                  {countdown.label}
                </p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button
                size="lg"
                className="h-12 rounded-full px-8 text-base"
                disabled={checkout.isPending}
                onClick={() => checkout.mutate()}
              >
                {checkout.isPending ? (
                  <>
                    <Loader2 className="animate-spin" /> {t("redirecting")}
                  </>
                ) : (
                  t("pay", { amount: formatAed(booking.totalFils, locale) })
                )}
              </Button>
              <Button
                variant="ghost"
                size="lg"
                className="h-12"
                disabled={release.isPending}
                onClick={() => release.mutate()}
              >
                {t("cancelHold")}
              </Button>
            </div>
          </>
        )}
      </div>
      <BookingSummary booking={booking} />
    </div>
  );
}
