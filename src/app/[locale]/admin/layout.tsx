import { getTranslations } from "next-intl/server";
import { DashboardNav } from "@/components/dashboard-nav";
import { RequireRole } from "@/components/require-role";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const t = await getTranslations("admin");
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <RequireRole roles={["admin"]}>
        <DashboardNav
          items={[
            { href: "/admin", label: t("overview") },
            { href: "/admin/approvals", label: t("approvals") },
            { href: "/admin/payouts", label: t("payouts") },
          ]}
        />
        {children}
      </RequireRole>
    </div>
  );
}
