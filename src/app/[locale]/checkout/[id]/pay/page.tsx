import { MockPayView } from "@/components/checkout/mock-pay-view";
import { RequireRole } from "@/components/require-role";

export default async function MockPayPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <RequireRole roles={["customer"]}>
        <MockPayView id={id} />
      </RequireRole>
    </div>
  );
}
