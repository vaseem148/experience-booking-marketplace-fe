import { ArrowRight, BadgeCheck, CalendarCheck, ShieldCheck } from "lucide-react";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SearchBar } from "@/components/home/search-bar";
import { Trending } from "@/components/home/trending";
import { Link } from "@/i18n/navigation";
import { CATEGORY_IMAGES, HERO_IMAGE } from "@/lib/images";
import { CATEGORIES } from "@/lib/types";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const tc = await getTranslations("categories");

  return (
    <>
      <section className="relative isolate flex min-h-[82vh] items-end overflow-hidden">
        <Image src={HERO_IMAGE} alt="" fill priority sizes="100vw" className="-z-20 object-cover" />
        <div className="from-teal-deep via-teal-deep/40 absolute inset-0 -z-10 bg-gradient-to-t to-transparent" />
        <div className="mx-auto w-full max-w-7xl px-4 pb-16 text-white sm:px-6">
          <p className="animate-rise text-dune text-sm font-semibold tracking-[0.25em] uppercase">{t("eyebrow")}</p>
          <h1
            className="animate-rise mt-3 max-w-3xl text-5xl leading-[1.02] font-extrabold sm:text-7xl"
            style={{ animationDelay: "80ms" }}
          >
            {t("title")}
          </h1>
          <p className="animate-rise mt-5 max-w-xl text-lg text-white/85" style={{ animationDelay: "160ms" }}>
            {t("subtitle")}
          </p>
          <div className="animate-rise mt-8" style={{ animationDelay: "240ms" }}>
            <SearchBar />
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-2 text-sm text-white/85">
            <li className="flex items-center gap-2">
              <CalendarCheck className="text-dune size-4" />
              {t("trust1")}
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="text-dune size-4" />
              {t("trust2")}
            </li>
            <li className="flex items-center gap-2">
              <BadgeCheck className="text-dune size-4" />
              {t("trust3")}
            </li>
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <h2 className="text-3xl font-bold sm:text-4xl">{t("categoriesTitle")}</h2>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {CATEGORIES.map((c, i) => (
            <Link
              key={c}
              href={`/experiences?category=${c}`}
              className={`group relative overflow-hidden rounded-2xl ${i === 0 || i === 5 ? "aspect-[3/4] md:row-span-2 md:aspect-auto" : "aspect-[4/3]"}`}
            >
              <Image
                src={CATEGORY_IMAGES[c]}
                alt=""
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <span className="absolute start-4 bottom-3 text-lg font-semibold text-white">{tc(c)}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="text-3xl font-bold sm:text-4xl">{t("trendingTitle")}</h2>
          <Link href="/experiences" className="text-terracotta flex items-center gap-1 text-sm font-semibold">
            {t("seeAll")} <ArrowRight className="size-4 rtl:rotate-180" />
          </Link>
        </div>
        <Trending />
      </section>
    </>
  );
}
