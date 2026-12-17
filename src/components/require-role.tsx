"use client";

import { useTranslations } from "next-intl";
import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { Role } from "@/lib/types";
import { useAuth } from "./auth";
import { EmptyState, LoadingBlock } from "./states";

/** Client-side gate: the API enforces roles; this only keeps the UI from flashing. */
export function RequireRole({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const { user, ready } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("common");

  useEffect(() => {
    if (ready && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [ready, user, router, pathname]);

  if (!ready || !user) return <LoadingBlock className="h-80" />;
  if (!roles.includes(user.role)) return <EmptyState title={t("forbidden")} />;
  return <>{children}</>;
}
