import type { Metadata } from "next";
import { tokenMetadata } from "../lib/branding";
import frame from "../lib/reference/frame.json";
import "./reference.css";
import "./fidelity.css";
export const metadata: Metadata = {
  metadataBase: new URL(tokenMetadata.website),
  other: {
    "token:ticker": tokenMetadata.ticker,
    "project:website": tokenMetadata.website,
  },
  twitter: { card: "summary", site: tokenMetadata.xHandle },
  title: "Idlex — Your idle GPU, earning",
  description:
    "The GPU supply network. Idle rigs in, verified compute out. Elysium edition.",
  icons: { icon: "/reference-assets/images/logo-tile.png" },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={frame.htmlClass}>
      <body>{children}</body>
    </html>
  );
}
