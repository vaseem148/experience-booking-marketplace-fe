import { Suspense } from "react";
import { TicketView } from "@/components/bookings/ticket-view";
import { RequireRole } from "@/components/require-role";
import { LoadingBlock } from "@/components/states";

export default async function BookingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <RequireRole roles={["customer", "admin", "vendor"]}>
        <Suspense fallback={<LoadingBlock />}>
          <TicketView id={id} />
        </Suspense>
      </RequireRole>
    </div>
  );
}
