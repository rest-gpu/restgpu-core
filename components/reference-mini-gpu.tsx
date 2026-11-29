"use client";
import {
  GpuDrawing,
  drawing,
  palette,
} from "../lib/reference-art/mini-gpu.mjs";
/** Exact compact SVG card that the original walkthrough mounts client-side. */
export function ReferenceMiniGpu() {
  return (
    <>
      <style>
        {
          "@keyframes gpu-illustration-spin{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){.gpu-illustration-fan{animation:none!important}}"
        }
      </style>
      <GpuDrawing
        drawing={drawing}
        palette={palette}
        signal={1}
        fanClassName="gpu-illustration-fan"
        fanStyle={(spin) => ({
          transformBox: "fill-box",
          transformOrigin: "center",
          animation: `gpu-illustration-spin 2.8s linear infinite${spin < 0 ? " reverse" : ""}`,
        })}
        className="block h-auto w-full mx-auto w-44"
      />
    </>
  );
}
