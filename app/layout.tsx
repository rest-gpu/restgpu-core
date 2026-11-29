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
    "token:status": tokenMetadata.launchStatus,
    ...(tokenMetadata.launchStatus === "live" && tokenMetadata.contract
      ? { "token:contract": tokenMetadata.contract }
      : {}),
  },
  twitter: {
    card: "summary",
    site: tokenMetadata.xHandle,
    title: "REST | GPU Supply Network",
    description: tokenMetadata.description,
    images: [tokenMetadata.image],
  },
  openGraph: {
    title: "REST | GPU Supply Network",
    description: tokenMetadata.description,
    siteName: tokenMetadata.name,
    url: tokenMetadata.website,
    images: [{ url: tokenMetadata.image, alt: "REST token" }],
  },
  title: "REST — Your idle GPU, earning",
  description: tokenMetadata.description,
  icons: { icon: tokenMetadata.image, apple: tokenMetadata.image },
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
