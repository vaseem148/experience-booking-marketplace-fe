"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Minus, Plus, ShieldCheck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth";
import { LoadingBlock } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useRouter } from "@/i18n/navigation";
import { api, ApiError } from "@/lib/api";
import { dubaiDate, formatAed, formatDate, formatTime } from "@/lib/format";
import type { Booking, ExperienceDetail, Slot } from "@/lib/types";
import { cn } from "@/lib/utils";

export function BookingPanel({ experience }: { experience: ExperienceDetail }) {
  const t = useTranslations("detail");
  const locale = useLocale();
  const router = useRouter();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [date, setDate] = useState<string | null>(null);
  const [slotId, setSlotId] = useState<string | null>(null);
  const [guests, setGuests] = useState(2);
  // One key per booking attempt: retries of the same attempt are deduplicated by the API.
  const attemptKey = useRef<string | null>(null);

  const slotsQuery = useQuery({
    queryKey: ["slots", experience.id],
    queryFn: () => api<Slot[]>(`/experiences/${experience.id}/slots`),
  });

  const byDate = useMemo(() => {
    const map = new Map<string, Slot[]>();
    for (const slot of slotsQuery.data ?? []) {
      const key = dubaiDate(slot.startsAt);
      map.set(key, [...(map.get(key) ?? []), slot]);
    }
    return map;
  }, [slotsQuery.data]);

  const activeDate = date ?? byDate.keys().next().value ?? null;
  const daySlots = activeDate ? (byDate.get(activeDate) ?? []) : [];
  const slot = daySlots.find((s) => s.id === slotId) ?? null;
  const isPrivate = experience.bookingMode === "private";
  const maxGuests = Math.min(
    experience.maxGuestsPerBooking,
    isPrivate ? experience.maxGuestsPerBooking : (slot?.remaining ?? experience.maxGuestsPerBooking),
  );
  const total = isPrivate ? experience.priceFils : experience.priceFils * guests;

  const hold = useMutation({
    mutationFn: () => {
      attemptKey.current ??= crypto.randomUUID();
      return api<Booking>("/bookings", {
        method: "POST",
        json: { slotId, guests },
        headers: { "Idempotency-Key": attemptKey.current },
      });
    },
    onSuccess: (booking) => {
      attemptKey.current = null;
      router.push(`/checkout/${booking.id}`);
    },
    onError: (error) => {
      attemptKey.current = null;
      toast.error(error instanceof ApiError ? error.message : String(error));
      if (error instanceof ApiError && error.code === "SOLD_OUT")
        void queryClient.invalidateQueries({ queryKey: ["slots", experience.id] });
    },
  });

  if (slotsQuery.isPending) return <LoadingBlock className="h-96" />;
  const dates = [...byDate.keys()].slice(0, 30);

  return (
    <div className="bg-card shadow-teal-deep/5 rounded-3xl border p-5 shadow-xl">
      <p className="text-2xl font-bold">
        {formatAed(experience.priceFils, locale)}
        <span className="text-muted-foreground text-sm font-normal">
          {" "}
          / {isPrivate ? t("privatePrice") : t("guests")}
        </span>
      </p>
      {dates.length === 0 ? (
        <p className="text-muted-foreground mt-4">{t("noSlots")}</p>
      ) : (
        <>
          <p className="mt-5 text-sm font-semibold">{t("pickDate")}</p>
          <div className="mt-2 flex gap-2 overflow-x-auto pb-2">
            {dates.map((d) => {
              const free = (byDate.get(d) ?? []).some((s) => s.remaining > 0);
              return (
                <button
                  key={d}
                  disabled={!free}
                  onClick={() => {
                    setDate(d);
                    setSlotId(null);
                  }}
                  className={cn(
                    "flex w-16 shrink-0 flex-col items-center rounded-xl border py-2 text-xs transition-colors disabled:opacity-40",
                    activeDate === d ? "border-terracotta bg-terracotta text-white" : "hover:border-terracotta",
                  )}
                >
                  <span>
                    {formatDate(`${d}T12:00:00+04:00`, locale, { weekday: "short", day: undefined, month: undefined })}
                  </span>
                  <span className="text-lg font-bold">
                    {formatDate(`${d}T12:00:00+04:00`, locale, {
                      weekday: undefined,
                      day: "numeric",
                      month: undefined,
                    })}
                  </span>
                  <span>
                    {formatDate(`${d}T12:00:00+04:00`, locale, { weekday: undefined, day: undefined, month: "short" })}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mt-4 text-sm font-semibold">{t("pickTime")}</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {daySlots.map((s) => (
              <button
                key={s.id}
                disabled={s.remaining === 0}
                onClick={() => setSlotId(s.id)}
                className={cn(
                  "rounded-xl border px-3 py-2 text-start transition-colors disabled:opacity-40",
                  slotId === s.id ? "border-teal bg-teal text-white" : "hover:border-teal",
                )}
              >
                <span className="block font-semibold">{formatTime(s.startsAt, locale)}</span>
                <span className="text-xs opacity-80">
                  {s.remaining === 0
                    ? t("soldOut")
                    : isPrivate
                      ? t("private", { max: experience.maxGuestsPerBooking })
                      : t("seatsLeft", { count: s.remaining })}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between">
            <span className="text-sm font-semibold">{t("guests")}</span>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                aria-label="-"
                disabled={guests <= 1}
                onClick={() => setGuests(guests - 1)}
              >
                <Minus />
              </Button>
              <span className="w-6 text-center font-semibold">{guests}</span>
              <Button
                variant="outline"
                size="icon"
                aria-label="+"
                disabled={guests >= maxGuests}
                onClick={() => setGuests(guests + 1)}
              >
                <Plus />
              </Button>
            </div>
          </div>

          <Separator className="my-5" />
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span>
                {isPrivate ? t("privatePrice") : t("price", { price: formatAed(experience.priceFils, locale), guests })}
              </span>
              <span>{formatAed(total, locale)}</span>
            </div>
            <div className="text-muted-foreground flex justify-between">
              <span>{t("vat")}</span>
              <span>{formatAed(Math.round((total * 500) / 10500), locale)}</span>
            </div>
            <div className="flex justify-between pt-2 text-base font-bold">
              <span>{t("total")}</span>
              <span>{formatAed(total, locale)}</span>
            </div>
          </div>

          {user ? (
            <Button
              className="mt-5 h-12 w-full rounded-full text-base"
              disabled={!slot || hold.isPending || user.role !== "customer"}
              onClick={() => hold.mutate()}
            >
              {hold.isPending ? (
                <>
                  <Loader2 className="animate-spin" /> {t("holding")}
                </>
              ) : (
                t("reserve")
              )}
            </Button>
          ) : (
            <Button
              className="mt-5 h-12 w-full rounded-full text-base"
              onClick={() => router.push(`/login?next=/experiences/${experience.slug}`)}
            >
              {t("loginToBook")}
            </Button>
          )}
        </>
      )}
      <p className="text-muted-foreground mt-4 flex items-center gap-2 text-xs">
        <ShieldCheck className="text-teal size-4" /> {t("freeCancel", { hours: experience.freeCancellationHours })}
      </p>
    </div>
  );
}
