import { load } from "cheerio";

export const tokenMetadata = {
  ticker: "$REST",
  website: "https://restgpu.xyz",
  x: "https://x.com/restgpux",
  xHandle: "@restgpux",
} as const;

export function brandText(text: string): string {
  return text
    .replace(/\bIDLEX\b/g, "REST")
    .replaceAll("@idlexnetwork", tokenMetadata.xHandle);
}

/** Apply current metadata while preserving the captured reference snapshots. */
export function brandHtml(html: string): string {
  const $ = load(brandText(html), {}, false);
  $("a[href]").each((_, element) => {
    const link = $(element);
    const href = link.attr("href") || "";
    if (/^https?:\/\/(?:www\.)?github\.com(?:\/|$)/i.test(href)) {
      link.remove();
    } else if (
      /^https?:\/\/(?:x|twitter)\.com\/idlexnetwork(?:[/?#]|$)/i.test(href)
    ) {
      link.attr("href", tokenMetadata.x);
    } else if (/^https?:\/\/(?:www\.)?idlex\.network\/?$/i.test(href)) {
      link.attr("href", tokenMetadata.website);
    }
  });
  $('footer a[href="' + tokenMetadata.x + '"]').each((_, element) => {
    const link = $(element);
    const item = link.closest("li");
    const websiteLink = $("<a>")
      .attr({
        href: tokenMetadata.website,
        target: "_blank",
        rel: "noreferrer",
        class: link.attr("class") || "",
      })
      .text("restgpu.xyz");
    if (item.length) item.before($("<li>").append(websiteLink));
    else link.before(websiteLink);
  });
  return $.html();
}
