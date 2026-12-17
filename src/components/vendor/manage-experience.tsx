"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { ErrorState, LoadingBlock } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, ApiError } from "@/lib/api";
import { dubaiDate, formatDate, formatTime, localized } from "@/lib/format";
import type { ExperienceDetail } from "@/lib/types";
import { cn } from "@/lib/utils";

interface Rule {
  daysOfWeek: number[];
  startTimes: string[];
  capacity: number;
}
interface Schedules {
  rules: Rule[];
  blockedDates: { id: string; date: string; reason: string | null }[];
}
interface CalendarSlot {
  id: string;
  startsAt: string;
  capacity: number;
  booked: number;
  active: boolean;
  bookings: number;
  held: number;
  checkedIn: number;
}

const onError = (e: unknown) => toast.error(e instanceof ApiError ? e.message : String(e));

export function ManageExperience({ id }: { id: string }) {
  const t = useTranslations("vendor");
  const locale = useLocale();
  const queryClient = useQueryClient();
  const experience = useQuery({
    queryKey: ["vendor-experience", id],
    queryFn: () => api<ExperienceDetail>(`/vendor/experiences/${id}`),
  });
  const schedules = useQuery({
    queryKey: ["schedules", id],
    queryFn: () => api<Schedules>(`/vendor/experiences/${id}/schedules`),
  });
  const slots = useQuery({
    queryKey: ["calendar", id],
    queryFn: () => api<CalendarSlot[]>(`/vendor/experiences/${id}/slots`),
  });
  const [rules, setRules] = useState<(Rule & { times: string })[]>([]);
  const [blockDate, setBlockDate] = useState("");

  const [loaded, setLoaded] = useState<Schedules | null>(null);
  if (schedules.data && schedules.data !== loaded) {
    setLoaded(schedules.data);
    setRules(schedules.data.rules.map((r) => ({ ...r, times: r.startTimes.join(", ") })));
  }

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["schedules", id] });
    void queryClient.invalidateQueries({ queryKey: ["calendar", id] });
  };
  const saveRules = useMutation({
    mutationFn: () =>
      api(`/vendor/experiences/${id}/schedules`, {
        method: "PUT",
        json: {
          rules: rules.map((r) => ({
            daysOfWeek: r.daysOfWeek,
            capacity: r.capacity,
            startTimes: r.times
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
          })),
        },
      }),
    onSuccess: () => {
      toast.success(t("saved"));
      refresh();
    },
    onError,
  });
  const block = useMutation({
    mutationFn: () => api(`/vendor/experiences/${id}/blocked-dates`, { method: "POST", json: { date: blockDate } }),
    onSuccess: () => {
      setBlockDate("");
      refresh();
    },
    onError,
  });
  const unblock = useMutation({
    mutationFn: (date: string) => api(`/vendor/experiences/${id}/blocked-dates/${date}`, { method: "DELETE" }),
    onSuccess: refresh,
    onError,
  });

  if (experience.isPending || schedules.isPending) return <LoadingBlock />;
  if (experience.isError || schedules.isError) return <ErrorState />;

  const weekday = (d: number) =>
    formatDate(new Date(Date.UTC(2024, 0, 7 + d, 8)), locale, { weekday: "short", day: undefined, month: undefined });
  const byDay = new Map<string, CalendarSlot[]>();
  for (const s of slots.data ?? []) byDay.set(dubaiDate(s.startsAt), [...(byDay.get(dubaiDate(s.startsAt)) ?? []), s]);

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">{localized(experience.data, "title", locale)}</h1>
      <section className="bg-card space-y-4 rounded-2xl border p-5">
        <h2 className="text-xl font-bold">{t("schedule")}</h2>
        {rules.map((rule, i) => (
          <div key={i} className="bg-muted/60 grid gap-3 rounded-xl p-4 lg:grid-cols-[1fr_1fr_120px_auto] lg:items-end">
            <div>
              <p className="mb-1 text-xs font-semibold">{t("days")}</p>
              <div className="flex flex-wrap gap-1">
                {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() =>
                      setRules(
                        rules.map((r, j) =>
                          j === i
                            ? {
                                ...r,
                                daysOfWeek: r.daysOfWeek.includes(d)
                                  ? r.daysOfWeek.filter((x) => x !== d)
                                  : [...r.daysOfWeek, d].sort(),
                              }
                            : r,
                        ),
                      )
                    }
                    className={cn(
                      "rounded-md border px-2 py-1 text-xs",
                      rule.daysOfWeek.includes(d) ? "border-teal bg-teal text-white" : "bg-background",
                    )}
                  >
                    {weekday(d)}
                  </button>
                ))}
              </div>
            </div>
            <label className="text-xs font-semibold">
              {t("times")}
              <Input
                dir="ltr"
                value={rule.times}
                onChange={(e) => setRules(rules.map((r, j) => (j === i ? { ...r, times: e.target.value } : r)))}
              />
            </label>
            <label className="text-xs font-semibold">
              {t("capacity")}
              <Input
                type="number"
                min={1}
                value={rule.capacity}
                onChange={(e) =>
                  setRules(rules.map((r, j) => (j === i ? { ...r, capacity: Number(e.target.value) } : r)))
                }
              />
            </label>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setRules(rules.filter((_, j) => j !== i))}
              aria-label="remove"
            >
              <Trash2 />
            </Button>
          </div>
        ))}
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() =>
              setRules([...rules, { daysOfWeek: [0, 1, 2, 3, 4, 5, 6], startTimes: [], times: "09:00", capacity: 10 }])
            }
          >
            <Plus /> {t("addRule")}
          </Button>
          <Button disabled={saveRules.isPending} onClick={() => saveRules.mutate()}>
            {t("save")}
          </Button>
        </div>
      </section>

      <section className="bg-card space-y-3 rounded-2xl border p-5">
        <h2 className="text-xl font-bold">{t("blockDate")}</h2>
        <div className="flex gap-2">
          <Input
            type="date"
            className="max-w-xs"
            min={dubaiDate(new Date())}
            value={blockDate}
            onChange={(e) => setBlockDate(e.target.value)}
          />
          <Button disabled={!blockDate || block.isPending} onClick={() => block.mutate()}>
            {t("block")}
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {schedules.data.blockedDates.map((b) => (
            <span
              key={b.id}
              className="bg-destructive/10 text-destructive flex items-center gap-1 rounded-full px-3 py-1 text-sm"
            >
              {formatDate(`${b.date}T12:00:00+04:00`, locale)}
              <button onClick={() => unblock.mutate(b.date)} aria-label="unblock">
                <X className="size-3" />
              </button>
            </span>
          ))}
        </div>
      </section>

      <section className="bg-card rounded-2xl border p-5">
        <h2 className="mb-4 text-xl font-bold">{t("slots")}</h2>
        {slots.isPending ? (
          <LoadingBlock className="h-40" />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[...byDay.entries()].map(([date, list]) => (
              <div key={date} className="rounded-xl border p-3">
                <p className="mb-2 text-sm font-semibold">{formatDate(`${date}T12:00:00+04:00`, locale)}</p>
                {list.map((s) => {
                  const pct = Math.round((s.booked / s.capacity) * 100);
                  return (
                    <div key={s.id} className={cn("mb-2 text-xs", !s.active && "line-through opacity-40")}>
                      <div className="flex justify-between">
                        <span>{formatTime(s.startsAt, locale)}</span>
                        <span>
                          {s.booked}/{s.capacity} · {s.held} {t("held")}
                        </span>
                      </div>
                      <div className="bg-muted mt-1 h-1.5 overflow-hidden rounded-full">
                        <div
                          className={cn("h-full", pct >= 100 ? "bg-destructive" : "bg-teal")}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
