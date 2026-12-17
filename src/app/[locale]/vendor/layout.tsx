import { getTranslations } from "next-intl/server";
import { DashboardNav } from "@/components/dashboard-nav";
import { RequireRole } from "@/components/require-role";

export default async function VendorLayout({ children }: { children: React.ReactNode }) {
  const t = await getTranslations("vendor");
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <RequireRole roles={["vendor"]}>
        <DashboardNav
          items={[
            { href: "/vendor", label: t("dashboard") },
            { href: "/vendor/experiences", label: t("experiences") },
            { href: "/vendor/bookings", label: t("bookings") },
            { href: "/vendor/check-in", label: t("checkIn") },
            { href: "/vendor/earnings", label: t("earnings") },
          ]}
        />
        {children}
      </RequireRole>
    </div>
  );
}
