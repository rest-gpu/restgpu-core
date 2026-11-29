import { notFound } from "next/navigation";
import type { Metadata } from "next";
import FaithfulSite, { routes } from "../../components/faithful-site";
export function generateStaticParams() {
  return routes
    .filter((route) => route.path !== "/")
    .map((route) => ({ slug: route.path.slice(1) }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const route = routes.find((route) => route.path === "/" + slug);
  return { title: route?.title, description: route?.description };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!routes.some((route) => route.path === "/" + slug)) notFound();
  return <FaithfulSite route={"/" + slug} />;
}
