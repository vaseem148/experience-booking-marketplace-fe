"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { EmptyState, LoadingBlock } from "@/components/states";
import { Button } from "@/components/ui/button";
import { api, ApiError } from "@/lib/api";
import { formatAed, formatDate } from "@/lib/format";

interface Row {
  payout: { id: string; amountFils: number; status: string; requestedAt: string };
  vendor: { id: string; name: string };
}

export function AdminPayouts() {
  const t = useTranslations("admin");
  const locale = useLocale();
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["admin-payouts"], queryFn: () => api<Row[]>("/admin/payouts") });
  const act = useMutation({
    mutationFn: ({ id, action }: { id: string; action: "approve" | "mark-paid" | "reject" }) =>
      api(`/admin/payouts/${id}/${action}`, {
        method: "POST",
        json:
          action === "mark-paid"
            ? { reference: window.prompt(t("reference"), `TRF-${Date.now().toString().slice(-6)}`) ?? "" }
            : action === "reject"
              ? { note: "Rejected by admin" }
              : {},
      }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["admin-payouts"] }),
    onError: (e) => toast.error(e instanceof ApiError ? e.message : String(e)),
  });

  if (query.isPending) return <LoadingBlock />;
  if (!query.data?.length) return <EmptyState title={t("none")} />;
  return (
    <div className="bg-card overflow-x-auto rounded-2xl border">
      <table className="w-full text-sm">
        <tbody className="divide-y">
          {query.data.map(({ payout, vendor }) => (
            <tr key={payout.id}>
              <td className="p-3 font-semibold">{vendor.name}</td>
              <td className="p-3">{formatDate(payout.requestedAt, locale)}</td>
              <td className="p-3">{formatAed(payout.amountFils, locale)}</td>
              <td className="p-3">{payout.status}</td>
              <td className="flex gap-2 p-3">
                {payout.status === "requested" && (
                  <Button size="sm" onClick={() => act.mutate({ id: payout.id, action: "approve" })}>
                    {t("approve")}
                  </Button>
                )}
                {payout.status === "approved" && (
                  <Button size="sm" onClick={() => act.mutate({ id: payout.id, action: "mark-paid" })}>
                    {t("markPaid")}
                  </Button>
                )}
                {(payout.status === "requested" || payout.status === "approved") && (
                  <Button size="sm" variant="outline" onClick={() => act.mutate({ id: payout.id, action: "reject" })}>
                    {t("reject")}
                  </Button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
