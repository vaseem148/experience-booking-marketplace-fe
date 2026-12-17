"use client";

import { Globe, LogOut, Menu, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useAuth } from "./auth";

export function SiteHeader() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/experiences", label: t("explore") },
    ...(user?.role === "customer" ? [{ href: "/bookings", label: t("bookings") }] : []),
    ...(user?.role === "vendor" ? [{ href: "/vendor", label: t("vendor") }] : []),
    ...(user?.role === "admin" ? [{ href: "/admin", label: t("admin") }] : []),
  ];

  return (
    <header className="border-border/60 bg-background/85 sticky top-0 z-40 border-b backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6">
        <Link href="/" className="font-display text-teal-deep text-2xl font-bold tracking-tight">
          Rihla<span className="text-terracotta">.</span>
        </Link>
        <nav className="hidden flex-1 items-center gap-5 text-sm md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={pathname.startsWith(l.href) ? "text-terracotta font-semibold" : "hover:text-terracotta"}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.replace(pathname, { locale: locale === "ar" ? "en" : "ar" })}
          >
            <Globe className="size-4" /> {t("language")}
          </Button>
          {user ? (
            <Button
              variant="outline"
              size="sm"
              className="hidden md:inline-flex"
              onClick={() => logout().then(() => router.push("/"))}
            >
              <LogOut className="size-4" /> {t("logout")}
            </Button>
          ) : (
            <Link href="/login" className={buttonVariants({ size: "sm", className: "hidden md:inline-flex" })}>
              {t("login")}
            </Link>
          )}
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
      {open && (
        <nav className="flex flex-col gap-3 border-t px-4 py-4 md:hidden" onClick={() => setOpen(false)}>
          {links.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
          {user ? (
            <button className="text-start" onClick={() => logout().then(() => router.push("/"))}>
              {t("logout")}
            </button>
          ) : (
            <Link href="/login">{t("login")}</Link>
          )}
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-teal-deep text-sand mt-20">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-6 py-10 text-sm sm:flex-row sm:justify-between">
        <span className="font-display text-xl font-bold">
          Rihla<span className="text-terracotta">.</span>
        </span>
        <span className="opacity-70">Portfolio demo · Dubai, UAE · Prices in AED incl. VAT</span>
      </div>
    </footer>
  );
}
