import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "IDLEX — Your idle GPU, earning. On Elysium.",
  description:
    "Explore a community-powered compute network for apps and agents. An IDLEX interface adapted for Elysium on Hyperliquid.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
