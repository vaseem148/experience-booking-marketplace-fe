"use client";

import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/navigation";
import { dubaiDate } from "@/lib/format";
import { CATEGORIES } from "@/lib/types";

export function SearchBar() {
  const t = useTranslations("home");
  const tc = useTranslations("categories");
  const router = useRouter();
  const [date, setDate] = useState("");
  const [guests, setGuests] = useState(2);
  const [category, setCategory] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (date) params.set("date", date);
    if (guests) params.set("guests", String(guests));
    if (category) params.set("category", category);
    router.push(`/experiences?${params.toString()}`);
  }

  const field = "flex flex-col gap-1 px-4 py-2 text-start";
  const label = "text-xs font-semibold uppercase tracking-wide text-muted-foreground";
  return (
    <form
      onSubmit={submit}
      className="bg-background/95 text-foreground grid w-full max-w-3xl grid-cols-1 gap-1 rounded-3xl p-2 shadow-2xl shadow-black/20 backdrop-blur sm:grid-cols-[1fr_1fr_0.7fr_auto] sm:items-center sm:divide-x sm:rounded-full rtl:sm:divide-x-reverse"
    >
      <label className={field}>
        <span className={label}>{t("category")}</span>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="bg-transparent text-sm outline-none"
        >
          <option value="">{t("anyCategory")}</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {tc(c)}
            </option>
          ))}
        </select>
      </label>
      <label className={field}>
        <span className={label}>{t("when")}</span>
        <input
          type="date"
          min={dubaiDate(new Date())}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="bg-transparent text-sm outline-none"
        />
      </label>
      <label className={field}>
        <span className={label}>{t("guests")}</span>
        <input
          type="number"
          min={1}
          max={20}
          value={guests}
          onChange={(e) => setGuests(Number(e.target.value))}
          className="w-16 bg-transparent text-sm outline-none"
        />
      </label>
      <Button type="submit" size="lg" className="h-12 rounded-full px-6">
        <Search className="size-4" /> {t("search")}
      </Button>
    </form>
  );
}
