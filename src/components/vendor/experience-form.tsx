"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ImagePlus, Loader2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { ExperienceImage } from "@/components/experience-image";
import { LoadingBlock } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "@/i18n/navigation";
import { api, ApiError } from "@/lib/api";
import { CATEGORIES, type ExperienceDetail } from "@/lib/types";

const EMPTY = {
  category: "desert_safari",
  titleEn: "",
  titleAr: "",
  summaryEn: "",
  summaryAr: "",
  descriptionEn: "",
  descriptionAr: "",
  inclusionsEn: [] as string[],
  inclusionsAr: [] as string[],
  images: [] as string[],
  durationMinutes: 180,
  meetingPointName: "",
  meetingPointNameAr: "",
  latitude: 25.2048,
  longitude: 55.2708,
  priceFils: 25000,
  bookingMode: "per_seat",
  maxGuestsPerBooking: 10,
  freeCancellationHours: 24,
};
type Form = typeof EMPTY;

export function ExperienceForm({ id }: { id?: string }) {
  const t = useTranslations("vendor");
  const tf = useTranslations("vendor.fields");
  const tc = useTranslations("categories");
  const router = useRouter();
  const queryClient = useQueryClient();
  const [form, setForm] = useState<Form>(EMPTY);
  const existing = useQuery({
    queryKey: ["vendor-experience", id],
    enabled: !!id,
    queryFn: () => api<ExperienceDetail>(`/vendor/experiences/${id}`),
  });

  // Copy server data into the editable form once it arrives (state adjusted during render).
  const [loaded, setLoaded] = useState<ExperienceDetail | null>(null);
  if (existing.data && existing.data !== loaded) {
    const d = existing.data;
    setLoaded(d);
    setForm(
      Object.fromEntries(
        Object.keys(EMPTY).map((k) => [k, d[k as keyof ExperienceDetail] ?? EMPTY[k as keyof Form]]),
      ) as Form,
    );
  }

  const save = useMutation({
    mutationFn: () =>
      api<{ id: string }>(id ? `/vendor/experiences/${id}` : "/vendor/experiences", {
        method: id ? "PATCH" : "POST",
        json: form,
      }),
    onSuccess: (saved) => {
      toast.success(t("saved"));
      void queryClient.invalidateQueries({ queryKey: ["vendor-experiences"] });
      router.push(`/vendor/experiences/${saved.id}`);
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : String(e)),
  });
  const upload = useMutation({
    mutationFn: (file: File) => {
      const body = new FormData();
      body.append("file", file);
      return api<{ url: string }>("/uploads/images", { method: "POST", body });
    },
    onSuccess: ({ url }) => setForm((f) => ({ ...f, images: [...f.images, url] })),
    onError: (e) => toast.error(e instanceof ApiError ? e.message : String(e)),
  });

  if (id && existing.isPending) return <LoadingBlock />;
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));
  const text = (k: keyof Form, opts: { area?: boolean; dir?: "rtl" } = {}) => (
    <div className="space-y-1.5">
      <Label htmlFor={k}>{tf(k as never)}</Label>
      {opts.area ? (
        <Textarea
          id={k}
          dir={opts.dir}
          rows={4}
          value={String(form[k])}
          onChange={(e) => set(k, e.target.value as never)}
        />
      ) : (
        <Input id={k} dir={opts.dir} value={String(form[k])} onChange={(e) => set(k, e.target.value as never)} />
      )}
    </div>
  );
  const num = (k: keyof Form, label: string, scale = 1, step = "1") => (
    <div className="space-y-1.5">
      <Label htmlFor={k}>{label}</Label>
      <Input
        id={k}
        type="number"
        step={step}
        value={Number(form[k]) / scale}
        onChange={(e) => set(k, Math.round(Number(e.target.value) * scale) as never)}
      />
    </div>
  );

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate();
      }}
    >
      <h1 className="text-3xl font-bold">{id ? t("edit") : t("new")}</h1>
      <div className="grid gap-4 md:grid-cols-2">
        {text("titleEn")}
        {text("titleAr", { dir: "rtl" })}
        {text("summaryEn")}
        {text("summaryAr", { dir: "rtl" })}
        {text("descriptionEn", { area: true })}
        {text("descriptionAr", { area: true, dir: "rtl" })}
        {text("meetingPointName")}
        {text("meetingPointNameAr", { dir: "rtl" })}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-1.5">
          <Label>{tf("category")}</Label>
          <select
            className="bg-background h-9 w-full rounded-lg border px-3 text-sm"
            value={form.category}
            onChange={(e) => set("category", e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {tc(c)}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label>{tf("mode")}</Label>
          <select
            className="bg-background h-9 w-full rounded-lg border px-3 text-sm"
            value={form.bookingMode}
            onChange={(e) => set("bookingMode", e.target.value)}
          >
            <option value="per_seat">{tf("per_seat")}</option>
            <option value="private">{tf("private")}</option>
          </select>
        </div>
        {num("priceFils", tf("price"), 100, "0.01")}
        {num("durationMinutes", tf("duration"))}
        {num("maxGuestsPerBooking", tf("maxGuests"))}
        {num("latitude", tf("lat"), 1, "any")}
        {num("longitude", tf("lng"), 1, "any")}
      </div>
      <div className="space-y-2">
        <Label>{tf("images")}</Label>
        <div className="flex flex-wrap gap-3">
          {form.images.map((src) => (
            <div key={src} className="relative">
              <ExperienceImage src={src} alt="" sizes="120px" className="size-28 rounded-xl" />
              <button
                type="button"
                className="bg-background absolute -end-2 -top-2 rounded-full p-1 shadow"
                onClick={() =>
                  set(
                    "images",
                    form.images.filter((i) => i !== src),
                  )
                }
              >
                <X className="size-3" />
              </button>
            </div>
          ))}
          <label className="text-muted-foreground hover:border-terracotta flex size-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed text-xs">
            {upload.isPending ? <Loader2 className="animate-spin" /> : <ImagePlus />}
            {tf("upload")}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) upload.mutate(f);
                e.target.value = "";
              }}
            />
          </label>
        </div>
      </div>
      <Button type="submit" size="lg" disabled={save.isPending}>
        {save.isPending && <Loader2 className="animate-spin" />}
        {t("save")}
      </Button>
    </form>
  );
}
