import { Suspense } from "react";
import { BrowseView } from "@/components/browse/browse-view";
import { LoadingGrid } from "@/components/states";

export default function ExperiencesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Suspense fallback={<LoadingGrid />}>
        <BrowseView />
      </Suspense>
    </div>
  );
}
