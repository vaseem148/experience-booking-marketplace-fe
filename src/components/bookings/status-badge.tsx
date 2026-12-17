"use client";

import { useTranslations } from "next-intl";
import type { BookingStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STYLES: Record<BookingStatus, string> = {
  held: "bg-amber-100 text-amber-900",
  confirmed: "bg-teal/15 text-teal",
  completed: "bg-muted text-foreground",
  cancelled: "bg-destructive/10 text-destructive",
  expired: "bg-muted text-muted-foreground",
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  const t = useTranslations("bookings");
  return (
    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", STYLES[status])}>
      {t(`status_${status}`)}
    </span>
  );
}
