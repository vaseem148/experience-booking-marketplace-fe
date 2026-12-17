import { Link } from "@/i18n/navigation";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-24 text-center">
      <p className="font-display text-terracotta text-7xl font-bold">404</p>
      <Link href="/" className="underline">
        Rihla
      </Link>
    </div>
  );
}
