import assert from 'node:assert/strict';
import test from 'node:test';
import { load } from 'cheerio';
import { applyPrelaunchHtml, renderContractPanel, prelaunchText } from '../lib/token-launch.mjs';
const address = '0x1111111111111111111111111111111111111111';
test('prelaunch CA panel never publishes or copies an address before launch', () => {
  const $ = load(renderContractPanel({contract: address, launchStatus: 'coming-soon'}));
  assert.ok($('[data-rest-copy-ca]').is(':disabled'));
  assert.equal($('[data-rest-copy-ca]').attr('data-rest-copy-ca'), '');
  assert.ok($.text().includes('Coming soon'));
  assert.ok(!$.html().includes(address));
});
test('CA copying requires both launch status and a valid configured address', () => {
  for (const contract of ['', 'coming soon', '<script>bad</script>']) {
    assert.ok(load(renderContractPanel({contract, launchStatus:'live'}))('button').is(':disabled'));
  }
  const $ = load(renderContractPanel({contract: address, launchStatus:'live'}));
  assert.equal($('button').is(':disabled'), false);
  assert.equal($('button').attr('data-rest-copy-ca'), address);
  assert.equal($('code').text(), address);
});
test('launch badges disappear and the hero announcement becomes a prelaunch CA panel', () => {
  const html = '<header><div><span aria-hidden="true"></span><a>$REST is live</a></div></header><section><a>New $REST is live</a><h1>Your idle GPU</h1><p>Node client out for Windows and Linux (NVIDIA). Jobs running since epoch 0, 18 Nov 2026.</p></section>';
  const $ = load(applyPrelaunchHtml(html, {contract:'', launchStatus:'coming-soon'}));
  assert.equal($('header a, section a').length, 0);
  assert.equal($('[data-rest-contract-panel]').length, 1);
  assert.ok(!$.text().includes('is live'));
});
test('old launch and payout history is replaced by upcoming milestones', () => {
  for (const text of ['$REST is live on Elysium.', 'Launched on Elysium through Pons, now trading on Uniswap v4.', 'All 1,000,000,000 $REST were minted to the Pons launchpad.', 'The contracts are live on Elysium.']) {
    assert.ok(!/is live|Launched on|were minted|contracts are live/.test(prelaunchText(text)));
  }
});

test('launched hero keeps the official CA panel and enables copying', () => {
  const $ = load(applyPrelaunchHtml('<section><h1>REST</h1><p>Node client out for Windows and Linux (NVIDIA).</p></section>', {contract:address, launchStatus:'live'}));
  assert.equal($('[data-rest-contract-panel]').length, 1);
  assert.equal($('[data-rest-copy-ca]').attr('data-rest-copy-ca'), address);
  assert.equal($('button').is(':disabled'), false);
});

test('a live token does not reactivate inherited network or reward claims', () => {
  const $ = load(applyPrelaunchHtml('<p>$REST is live on Elysium. Nodes can register now; jobs have been running since epoch 0.</p><p>The contracts are live on Elysium.</p>', {contract:address, launchStatus:'live'}));
  assert.ok($.text().includes('$REST is live on Elysium.'));
  assert.ok($.text().includes('Compute services and reward integrations are still being prepared.'));
  assert.ok(!/jobs have been running|contracts are live/.test($.text()));
});
