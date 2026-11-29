import { load } from "cheerio";
import { tokenMetadata } from "./token-metadata";
export { tokenMetadata };

export function brandText(text: string): string {
  return text
    .replace(/https?:\/\/(?:www\.)?idlex\.network/gi, tokenMetadata.website)
    .replace(/\b(?:www\.)?idlex\.network/gi, "restgpu.xyz")
    .replaceAll("@idlexnetwork", tokenMetadata.xHandle)
    .replace(/idlex/gi, (name) =>
      name === "idlex" ? "rest" : tokenMetadata.name,
    )
    .replace(/Robinhood Chain/g, "Elysium");
}

/** Brand rendered content without rewriting source snapshots or resource paths. */
export function brandHtml(html: string): string {
  const $ = load(html, {}, false);
  $("*")
    .contents()
    .each((_, node) => {
      if (node.type === "text") node.data = brandText(node.data);
    });
  $("[aria-label],[title],[alt],[placeholder],[value]").each((_, element) => {
    const item = $(element);
    for (const attr of ["aria-label", "title", "alt", "placeholder", "value"]) {
      const value = item.attr(attr);
      if (value) item.attr(attr, brandText(value));
    }
  });
  $('img[src="/reference-assets/images/logo-tile.png"]').attr(
    "src",
    tokenMetadata.image,
  );
  $("a[href]").each((_, element) => {
    const link = $(element);
    const href = link.attr("href") || "";
    if (/^https?:\/\/(?:www\.)?github\.com(?:\/|$)/i.test(href)) {
      link.remove();
    } else if (
      /^https?:\/\/(?:x|twitter)\.com\/idlexnetwork(?:[/?#]|$)/i.test(href)
    ) {
      link.attr("href", tokenMetadata.x);
    } else if (/^https?:\/\/(?:www\.)?idlex\.network(?:[/?#]|$)/i.test(href)) {
      const url = new URL(href);
      link.attr(
        "href",
        url.pathname.startsWith("/downloads/")
          ? url.pathname
          : tokenMetadata.website + url.pathname + url.search + url.hash,
      );
    }
  });
  // Do not present the reference project's remote installer as a REST release.
  $("pre").each((_, element) => {
    if ($(element).text().includes("raw.githubusercontent.com/"))
      $(element).text("# REST node installer URL is not configured.");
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
        "data-rest-website": "",
      })
      .text("restgpu.xyz");
    if (item.length) item.before($("<li>").append(websiteLink));
    else link.before(websiteLink);
  });
  return $.html();
}
