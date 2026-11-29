import fs from "node:fs";
import path from "node:path";
import frame from "../lib/reference/frame.json";
import capturedRoutes from "../lib/reference/routes.json";
import { brandHtml, brandText } from "../lib/branding";
const routes = capturedRoutes.map((route) => ({
  ...route,
  title: brandText(route.title),
  description: brandText(route.description),
}));
import ReferenceInteractions from "./reference-interactions";
export { routes };
export type CapturedSection = { name: string; html: string };
export type CapturedPage = {
  path: string;
  title: string;
  description: string;
  mainClass: string;
  layout?: "document";
  sections: CapturedSection[];
};
export function getReferencePage(route: string): CapturedPage {
  const item = routes.find((item) => item.path === route);
  if (!item) throw new Error(`Unknown reference route: ${route}`);
  return JSON.parse(
    fs.readFileSync(
      path.join(
        process.cwd(),
        "lib",
        "reference",
        "pages",
        item.file + ".json",
      ),
      "utf8",
    ),
  );
}
function ReferenceSection({ section }: { section: CapturedSection }) {
  return (
    <div
      data-reference-section={section.name}
      style={{ display: "contents" }}
      dangerouslySetInnerHTML={{ __html: section.html }}
    />
  );
}
export default function FaithfulSite({ route = "/" }: { route?: string }) {
  const captured = getReferencePage(route);
  const page = {
    ...captured,
    sections: captured.sections.map((section) => ({
      ...section,
      html: brandHtml(section.html),
    })),
  };
  if (page.layout === "document")
    return (
      <>
        <div
          style={{ display: "contents" }}
          dangerouslySetInnerHTML={{ __html: brandHtml(frame.defs) }}
        />
        {page.sections.map((section) => (
          <ReferenceSection key={section.name} section={section} />
        ))}
        <ReferenceInteractions route={route} />
      </>
    );
  return (
    <>
      <div
        style={{ display: "contents" }}
        dangerouslySetInnerHTML={{
          __html: brandHtml(frame.defs + frame.header),
        }}
      />
      <main className={page.mainClass}>
        {page.sections.map((section) => (
          <ReferenceSection key={section.name} section={section} />
        ))}
      </main>
      <div
        style={{ display: "contents" }}
        dangerouslySetInnerHTML={{ __html: brandHtml(frame.footer) }}
      />
      <ReferenceInteractions route={route} />
    </>
  );
}
