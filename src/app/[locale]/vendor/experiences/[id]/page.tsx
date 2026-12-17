import { ManageExperience } from "@/components/vendor/manage-experience";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ManageExperience id={id} />;
}
