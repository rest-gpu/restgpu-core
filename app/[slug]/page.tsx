import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Subpage from "../../components/subpage";
import { pages } from "../../lib/pages";
export function generateStaticParams() {
  return Object.keys(pages).map((slug) => ({ slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return { title: `${pages[slug]?.title || "Not found"} — IDLEX on Elysium` };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!pages[slug]) notFound();
  return <Subpage slug={slug} />;
}
