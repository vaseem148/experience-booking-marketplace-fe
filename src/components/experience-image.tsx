"use client";

import { Mountain } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

/** Remote photo with a graceful sand-coloured placeholder when missing or broken. */
export function ExperienceImage({
  src,
  alt,
  className,
  sizes = "(max-width: 768px) 100vw, 33vw",
  priority,
}: {
  src: string | null | undefined;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={cn("from-sand to-dune/60 flex items-center justify-center bg-gradient-to-br", className)}>
        <Mountain className="text-teal/50 size-10" />
      </div>
    );
  }
  const remote = src.startsWith("https://images.unsplash.com");
  return (
    <div className={cn("bg-sand relative overflow-hidden", className)}>
      {remote ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- vendor uploads are served by the API proxy
        <img src={src} alt={alt} className="absolute inset-0 size-full object-cover" onError={() => setFailed(true)} />
      )}
    </div>
  );
}
