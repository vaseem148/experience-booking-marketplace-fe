"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, MapPin, Navigation, Star } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";
import { toast } from "sonner";
import { ExperienceImage } from "@/components/experience-image";
import { ErrorState, LoadingBlock } from "@/components/states";
import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "@/i18n/navigation";
import { api, ApiError } from "@/lib/api";
import { formatAed, formatDate, formatTime, localized } from "@/lib/format";
import type { Booking } from "@/lib/types";
import { StatusBadge } from "./status-badge";

export function TicketView({ id }: { id: string }) {
  const t = useTranslations("bookings");
  const locale = useLocale();
  const params = useSearchParams();
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const query = useQuery({ queryKey: ["booking", id], queryFn: () => api<Booking>(`/bookings/${id}`) });
  const onError = (e: unknown) => toast.error(e instanceof ApiError ? e.message : String(e));

  const cancel = useMutation({
    mutationFn: () => api<Booking>(`/bookings/${id}/cancel`, { method: "POST" }),
    onSuccess: (b) => {
      queryClient.setQueryData(["booking", id], b);
      void queryClient.invalidateQueries({ queryKey: ["bookings"] });
      toast.success(t("cancelled", { amount: formatAed(b.refundedFils, locale) }));
    },
    onError,
  });
  const review = useMutation({
    mutationFn: () => api(`/bookings/${id}/review`, { method: "POST", json: { rating, comment } }),
    onSuccess: () => {
      toast.success(t("thanks"));
      void query.refetch();
    },
    onError,
  });

  if (query.isPending) return <LoadingBlock className="h-96" />;
  if (query.isError) return <ErrorState onRetry={() => void query.refetch()} />;
  const b = query.data;
  const title = localized(b.experience, "title", locale);

  return (
    <div className="space-y-6">
      {params.get("paid") && b.status === "confirmed" && (
        <p className="bg-teal/10 text-teal flex items-center gap-2 rounded-2xl p-4 font-medium">
          <CheckCircle2 /> {t("paidBanner")}
        </p>
      )}
      <div className="bg-card grid overflow-hidden rounded-3xl border md:grid-cols-[1fr_320px]">
        <div>
          <ExperienceImage src={b.experience.image} alt="" className="aspect-[16/7]" />
          <div className="space-y-3 p-6">
            <div className="flex items-center gap-2">
              <StatusBadge status={b.status} />
            </div>
            <h1 className="text-3xl font-bold">{title}</h1>
            <p className="text-lg">
              {formatDate(b.slot.startsAt, locale, { year: "numeric" })} · {formatTime(b.slot.startsAt, locale)}
            </p>
            <p className="text-muted-foreground">
              {t("guests", { count: b.guests })} · {formatAed(b.totalFils, locale)} · {b.vendor.name}
            </p>
            <p className="flex items-center gap-2 text-sm">
              <MapPin className="text-teal size-4" />
              {localized(b.experience, "meetingPointName", locale) || b.experience.meetingPointName}
            </p>
            <a
              className={buttonVariants({ variant: "outline", size: "sm" })}
              href={`https://www.google.com/maps/dir/?api=1&destination=${b.experience.latitude},${b.experience.longitude}`}
              target="_blank"
              rel="noreferrer"
            >
              <Navigation className="size-4" /> {t("directions")}
            </a>
          </div>
        </div>
        <div className="bg-sand/60 flex flex-col items-center justify-center gap-3 border-t border-dashed p-6 text-center md:border-s md:border-t-0">
          {b.ticket ? (
            <>
              <p className="font-semibold">{t("ticket")}</p>
              <div className="rounded-2xl bg-white p-4 shadow">
                <QRCodeSVG value={`RIHLA:${b.ticket.qrPayload}`} size={180} />
              </div>
              <p className="text-muted-foreground text-xs">{t("showQr")}</p>
              <p className="font-mono text-xl font-bold tracking-widest" dir="ltr">
                {b.ticket.code}
              </p>
              {b.checkedInAt && (
                <p className="text-teal text-sm">{t("checkedIn", { date: formatTime(b.checkedInAt, locale) })}</p>
              )}
            </>
          ) : b.status === "held" ? (
            <Link href={`/checkout/${b.id}`} className={buttonVariants()}>
              {t("completePayment")}
            </Link>
          ) : (
            <p className="font-mono text-lg" dir="ltr">
              {b.code}
            </p>
          )}
        </div>
      </div>

      {b.status === "confirmed" && (
        <div className="bg-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-5">
          <p className="text-sm">
            {b.cancellation.allowed
              ? t("freeUntil", {
                  date: `${formatDate(b.cancellation.freeUntil, locale)} ${formatTime(b.cancellation.freeUntil, locale)}`,
                })
              : t("noCancel")}
          </p>
          {b.cancellation.allowed && (
            <Button
              variant="destructive"
              disabled={cancel.isPending}
              onClick={() => {
                if (window.confirm(t("cancelConfirm", { amount: formatAed(b.cancellation.refundFils, locale) })))
                  cancel.mutate();
              }}
            >
              {t("cancel")}
            </Button>
          )}
        </div>
      )}

      {b.canReview && (
        <form
          className="bg-card space-y-3 rounded-2xl border p-5"
          onSubmit={(e) => {
            e.preventDefault();
            review.mutate();
          }}
        >
          <p className="font-semibold">{t("review")}</p>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button type="button" key={n} onClick={() => setRating(n)} aria-label={String(n)}>
                <Star className={n <= rating ? "fill-terracotta text-terracotta" : "text-muted-foreground"} />
              </button>
            ))}
          </div>
          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={t("reviewPlaceholder")}
            minLength={10}
            required
          />
          <Button type="submit" disabled={review.isPending || comment.trim().length < 10}>
            {t("submitReview")}
          </Button>
        </form>
      )}
      {b.review && (
        <div className="bg-card rounded-2xl border p-5">
          <p className="flex gap-1">
            {Array.from({ length: b.review.rating }, (_, i) => (
              <Star key={i} className="fill-terracotta text-terracotta size-4" />
            ))}
          </p>
          <p className="mt-2">{b.review.comment}</p>
        </div>
      )}
    </div>
  );
}
