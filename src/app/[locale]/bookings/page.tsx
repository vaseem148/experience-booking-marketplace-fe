import { BookingsList } from "@/components/bookings/bookings-list";
import { RequireRole } from "@/components/require-role";

export default function BookingsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <RequireRole roles={["customer"]}>
        <BookingsList />
      </RequireRole>
    </div>
  );
}
