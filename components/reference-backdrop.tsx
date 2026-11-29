"use client";
import { OriginalBackdrop } from "../lib/reference-art/backdrop.mjs";
/** The source site's noise/aurora WebGL background, including visibility cleanup. */
export function ReferenceBackdrop({
  tone = "light",
}: {
  tone?: "light" | "dark";
}) {
  return <OriginalBackdrop tone={tone} className="z-0" />;
}
