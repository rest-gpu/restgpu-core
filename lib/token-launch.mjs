import { load } from "cheerio";

export function prelaunchText(text) {
  if (/^Yes\. \$REST is live/.test(text)) return "Not yet. $REST is preparing to launch on Elysium. The official contract address will be published here after launch.";
  if (/^\$REST is live/.test(text)) return "$REST is not live yet. Token deployment and launch details are coming soon.";
  if (/^Node client out for Windows|^Jobs have been running since epoch/.test(text)) return "$REST launch is coming soon. Deployment details will be announced here.";
  if (/^All 1,000,000,000 \$REST were minted/.test(text)) return "$REST has not launched yet. Final supply, allocation, distribution and liquidity details will be published before launch.";
  if (/^Launched on Elysium through Pons/.test(text)) return "$REST deployment on Elysium is coming soon. The official contract address and trading details will be announced after launch.";
  if (/^Launched|^Launch \(done\):/.test(text)) return "$REST is preparing to launch on Elysium. Contract deployment, network activation and reward distribution are upcoming milestones.";
  if (/^\$REST live on Elysium/.test(text)) return "$REST deployment on Elysium, contract verification and network launch are planned.";
  if (/^Jobs \(done\):|^Image and text jobs since epoch|^Image \(Stable Diffusion|^Every epoch's work receipts sealed/.test(text)) return "Planned: verified AI jobs, onchain work receipts and node rewards after network launch.";
  if (/^Tokenized NVDA to every qualifying holder|^The vault fills from/.test(text)) return "Planned: the Holder Vault will distribute tokenized NVDA to eligible $REST holders. Reward activation and final rules will be announced after launch; payouts have not started.";
  if (/^Your credited rewards sit/.test(text)) return "After reward contracts launch, verified work is intended to earn $REST credited to node balances. Claiming and credit history will become available once the integration is activated.";
  if (/^The contracts are live|^Today every admin role/.test(text)) return "REST contracts have not been deployed yet. Contract addresses, administrative controls and audit status will be published before activation.";
  if (/^Whole supply sold|^Fair launch on Pons|^Fair launch: 100% sold/.test(text)) return "Launch and distribution details coming soon";
  if (/^The scheduler runs in production/.test(text)) return "Planned: connect the scheduler to deployed REST contracts and enable node registration after launch.";
  if (/^x402 pay-per-job, the Linux client|^Builders and agents:/.test(text)) return "Planned: x402 payments, node clients, reward claiming, builder APIs and token top-ups. Deployment and integration details will be announced as each feature becomes available.";
  if (/^Nodes set their own price, builders pick|^Open market \(now, beta\):/.test(text)) return "Planned: an open GPU marketplace, agent integrations, reputation tiers, rentals and support for larger AI workloads.";
  if (/^100[\u2013-]200 \$REST per verified job/.test(text)) return "Planned: $REST rewards for verified jobs, subject to the final reward rules published after launch.";
  return text
    .replace(/\$REST live\b/g, "$REST launch coming soon")
    .replace(/Launch \(done\)/g, "Launch (upcoming)")
    .replace(/Jobs \(done\)/g, "Jobs (planned)")
    .replace(/contracts deployed and source-verified/g, "contract deployment and verification planned")
    .replace(/The contracts are live on Elysium[^.]*\./g, "Contract deployment on Elysium is pending.")
    .replace(/Paying out since epoch 0[^.]*\./g, "Payouts will begin after launch.")
    .replace(/The first (?:reward )?pool \(V1\)[^.]*\./g, "Reward pools will be activated after launch.")
    .replace(/From 18 Nov 2026/g, "After launch")
    .replace(/since epoch 0(?: \(18 Nov 2026\))?/g, "after launch")
    .replace(/from epoch 0 on/g, "after launch")
    .replace(/Token launch/g, "Planned token launch")
    .replace(/Whole supply sold on the bonding curve, now on Uniswap v4/g, "Launch and distribution details coming soon")
    .replace(/Every verified job earns you \$REST/g, "After launch, every verified job will earn you $REST")
    .replace(/the \$REST you hold earns tokenized NVDA/g, "eligible $REST holdings will earn tokenized NVDA")
    .replace(/Phase (\d+)\s*$/, "Phase $1")
    .replace(/\bDone\b/g, "Planned")
    .replace(/^Now$/, "Planned")
    .replace(/^Network live$/, "Network launch coming soon")
    .replace(/^Contracts source-verified$/, "Contract verification planned")
    .replace(/^The REST contracts on Elysium are source-verified[^.]*\./, "Contract deployment and source verification on Elysium are planned.")
    .replace(/^No waitlist: download[^.]*\./, "REST is preparing to launch. Node activation details will be published after deployment.")
    .replace(/Fair launch on Pons: 100% sold to the public\./g, "Planned distribution details will be confirmed before launch.");
}

export function renderContractPanel({ contract, launchStatus }) {
  const ready = launchStatus === "live" && /^0x[0-9a-fA-F]{40}$/.test(contract);
  return '<div class="rest-contract-panel" data-rest-contract-panel><div class="rest-contract-field"><strong class="rest-contract-ticker">$REST</strong><span class="rest-contract-divider" aria-hidden="true"></span><span class="rest-contract-label">CA</span><code class="rest-contract-value">' + (ready ? contract : 'Coming soon') + '</code><button type="button" data-rest-copy-ca="' + (ready ? contract : '') + '"' + (ready ? '' : ' disabled') + ' aria-label="Copy REST contract address" title="' + (ready ? 'Copy contract address' : 'Available after launch') + '"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button></div><span class="rest-contract-feedback" role="status" aria-live="polite"></span></div>';
}

export function applyPrelaunchHtml(html, metadata) {
  const $ = load(html, {}, false);
  $('p').filter((_, el) => /^Node client out for Windows/.test($(el).text().trim()) && $(el).closest('section').find('h1').length > 0).replaceWith(renderContractPanel(metadata));
  // Token deployment does not activate compute, payment or reward services.
  $('a').filter((_, el) => /^(?:New\s*)?\$REST is live$/.test($(el).text().trim())).each((_, el) => {
    const badge = $(el);
    if (badge.parent().find('> span[aria-hidden="true"]').length && badge.closest('header').length) badge.parent().remove();
    else badge.remove();
  });
  $('*').contents().each((_, node) => {
    if (node.type === 'text') node.data = prelaunchText(node.data);
  });
  // Hide inherited roadmap progress and active-phase markers until REST launches.
  $('span').filter((_, el) => /We are here/.test($(el).text())).remove();
  $('p,div').filter((_, el) => /^Progress/.test($(el).text().trim()) && $(el).text().trim().length < 150).each((_, el) => {
    if ($(el).find('h1,h2,h3').length === 0) $(el).remove();
  });
  // The captured setup announcement is replaced by the official launch panel.
  $('p').filter((_, el) => $(el).text().trim() === '$REST launch is coming soon. Deployment details will be announced here.').each((_, el) => {
    if ($(el).closest('section').find('h1').length) $(el).replaceWith(renderContractPanel(metadata));
  });
  // Captured roadmap completion flags describe the source network, not REST.
  $('span,p').filter((_, el) => $(el).children().length === 0 && /^(Done|Now|Live, in beta\.)$/.test($(el).text().trim())).each((_, el) => $(el).text('Planned'));
  if (metadata.launchStatus === 'live') {
    const updates = new Map([
      ['$REST launch is coming soon. Deployment details will be announced here.', '$REST is deployed on Elysium. Node activation details will be announced here.'],
      ['$REST is not live yet. Token deployment and launch details are coming soon.', '$REST is live on Elysium. Compute services and reward integrations are still being prepared.'],
      ['Not yet. $REST is preparing to launch on Elysium. The official contract address will be published here after launch.', '$REST is deployed on Elysium. Compute services and reward integrations are still being prepared.'],
      ['$REST has not launched yet. Final supply, allocation, distribution and liquidity details will be published before launch.', '$REST is deployed on Elysium. Supply, allocation and distribution details will be published separately.'],
      ['$REST deployment on Elysium is coming soon. The official contract address and trading details will be announced after launch.', '$REST is deployed on Elysium. The official token address is published on restgpu.xyz.'],
      ['$REST is preparing to launch on Elysium. Contract deployment, network activation and reward distribution are upcoming milestones.', '$REST is deployed on Elysium. Network activation and reward distribution remain upcoming milestones.'],
      ['$REST deployment on Elysium, contract verification and network launch are planned.', '$REST is deployed on Elysium. Contract verification and network activation are separate milestones.'],
      ['$REST launch coming soon', '$REST token deployed'],
    ]);
    $('*').contents().each((_, node) => {
      if (node.type === 'text' && updates.has(node.data.trim())) node.data = updates.get(node.data.trim());
    });
  }
  return $.html();
}
