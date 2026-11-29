import type { ComponentType, CSSProperties } from "react";
export const drawing: unknown;
export const palette: unknown;
export const GpuDrawing: ComponentType<{
  drawing: unknown;
  palette: unknown;
  signal?: number;
  fanClassName?: string;
  fanStyle?: (spin: number) => CSSProperties;
  className?: string;
}>;
