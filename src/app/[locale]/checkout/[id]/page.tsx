import { CheckoutView } from "@/components/checkout/checkout-view";
import { RequireRole } from "@/components/require-role";

export default async function CheckoutPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <RequireRole roles={["customer"]}>
        <CheckoutView id={id} />
      </RequireRole>
    </div>
  );
}
