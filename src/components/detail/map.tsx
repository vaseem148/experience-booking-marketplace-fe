"use client";

import dynamic from "next/dynamic";
import { LoadingBlock } from "@/components/states";

// Leaflet touches `window`, so it is only ever rendered on the client.
export const LocationMap = dynamic(() => import("./location-map"), {
  ssr: false,
  loading: () => <LoadingBlock className="h-72" />,
});
