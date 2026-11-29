import { load } from "cheerio";
import { applyPrelaunchHtml } from "./token-launch.mjs";
import { applyElysiumPalette } from "./elysium-palette.mjs";
import { elysiumIconPath } from "./elysium-icon";
import { tokenMetadata } from "./token-metadata";
export { tokenMetadata };

export function brandText(text: string): string {
  return text
    .replace(/https?:\/\/(?:www\.)?idlex\.network/gi, tokenMetadata.website)
    .replace(/\b(?:www\.)?idlex\.network/gi, "restgpu.xyz")
    .replaceAll("@idlexnetwork", tokenMetadata.xHandle)
    .replaceAll("USDG", "USDC")
    .replaceAll("usdg", "usdc")
    .replaceAll("Usdg", "Usdc")
    .replace(/idlex/gi, (name) =>
      name === "idlex" ? "rest" : tokenMetadata.name,
    )
    .replace(/Robinhood Chain/g, "Elysium")
    .replace(
      "Illustrative numbers. Pick a chapter to jump to it.",
      "Illustrative flow. Prices shown in USD; payment token and settlement integration pending.",
    )
    .replace(
      /Elysium \(chain id 4663\)/gi,
      "Elysium (deployment chain ID configured by the operator)",
    );
}

/** Brand rendered content without rewriting source snapshots or resource paths. */
export function brandHtml(html: string): string {
  const $ = load(applyElysiumPalette(html), {}, false);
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
  // Captured pages used the Robinhood feather even after their labels changed.
  $("svg").each((_, element) => {
    const icon = $(element);
    if (icon.find("path").toArray().some((path) => ($(path).attr("d") || "").startsWith("M69.092 15.352"))) {
      icon.replaceWith($("<img>").attr({
        src: tokenMetadata.image,
        alt: "REST token",
        width: "100",
        height: "100",
        "data-rest-token-art": "",
        class: (icon.attr("class") || "").replace(/idlex-mark/g, "rest-token-art") + " rounded-full object-contain",
      }));
      return;
    }

    if (icon.find("path").toArray().some((path) => ($(path).attr("d") || "").startsWith("M96.8933 0.3623"))) {
      icon.replaceWith($("<span>").attr({ "data-payment-token": "usdc", class: "text-xs font-semibold" }).text("USDC"));
      return;
    }
    if (
      !icon
        .find("path")
        .toArray()
        .some((path) => ($(path).attr("d") || "").startsWith("M2.84 24h"))
    )
      return;
    icon.attr({
      viewBox: "0 13.5 364 364",
      "data-network-icon": "elysium",
      fill: "currentColor",
    });
    icon.empty().append(
      $("<path>").attr({
        d: elysiumIconPath,
        "fill-rule": "evenodd",
        "clip-rule": "evenodd",
      }),
    );
    const parent = icon.parent();
    const style = parent.attr("style");
    if (style) parent.attr("style", style.replace(/#00c805/gi, "#2D7388"));
  });
  $("a[href]").each((_, element) => {
    const link = $(element);
    const href = link.attr("href") || "";
    if (/^https?:\/\/(?:www\.)?paxos\.com\/usdg(?:[/?#]|$)/i.test(href)) {
      link.attr("href", "https://www.circle.com/usdc");
      return;
    }
    if (/^https?:\/\/[^/]*robinhood[^/]*(?:\/|$)/i.test(href)) {
      // These are source-network transactions, not verified Elysium receipts.
      link.replaceWith(
        $("<span>")
          .attr({
            class: "text-xs text-muted",
            title: "Reference receipt; REST settlement is not connected.",
            "data-reference-receipt": "",
          })
          .text("Reference"),
      );
    } else if (/^https?:\/\/(?:www\.)?github\.com(?:\/|$)/i.test(href)) {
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
    const isIconButton = link.find("svg").length > 0;
    if (isIconButton) link.parent().attr("data-rest-footer-actions", "");
    const websiteLink = $("<a>")
      .attr({
        href: tokenMetadata.website,
        target: "_blank",
        rel: "noreferrer",
        class: isIconButton
          ? "text-sm font-medium text-ink transition-colors hover:text-muted"
          : link.attr("class") || "",
        "data-rest-website": "",
      })
      .text("restgpu.xyz");
    if (item.length) item.before($("<li>").append(websiteLink));
    else link.before(websiteLink);
  });
  $("footer li")
    .filter((_, element) =>
      /^Telegram\s*\[@HANDLE\]$/.test($(element).text().trim()),
    )
    .remove();
  $('[data-reference-tabs="api"] [role="tab"]').each((_, tab) => {
    $(tab).attr(
      "tabindex",
      $(tab).attr("aria-selected") === "true" ? "0" : "-1",
    );
  });
  return tokenMetadata.launchStatus === "live" ? $.html() : applyPrelaunchHtml($.html(), tokenMetadata);
}
