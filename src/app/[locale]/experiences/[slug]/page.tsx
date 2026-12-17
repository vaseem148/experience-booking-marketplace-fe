import { ExperienceView } from "@/components/detail/experience-view";

export default async function ExperiencePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <ExperienceView slug={slug} />
    </div>
  );
}
