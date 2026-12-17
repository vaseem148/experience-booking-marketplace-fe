import Image from "next/image";
import { Suspense } from "react";
import { RegisterForm } from "@/components/auth-forms";
import { CATEGORY_IMAGES } from "@/lib/images";

export default function Page() {
  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 md:items-center">
      <div className="mx-auto w-full max-w-md">
        <Suspense>
          <RegisterForm />
        </Suspense>
      </div>
      <div className="relative hidden aspect-[4/5] overflow-hidden rounded-3xl md:block">
        <Image src={CATEGORY_IMAGES.yacht_charter} alt="" fill sizes="50vw" className="object-cover" />
      </div>
    </div>
  );
}
