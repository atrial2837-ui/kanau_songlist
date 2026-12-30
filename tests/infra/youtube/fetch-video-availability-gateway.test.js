import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FetchVideoAvailabilityGateway } from '../../../src/infra/youtube/fetch-video-availability-gateway.js';

const URL_A = 'https://www.youtube.com/live/AAAAAAAAAAA?si=x';
const gateway = (embed, thumb) => new FetchVideoAvailabilityGateway(async (url) => {
  const status = url.includes('/oembed') ? embed : thumb;
  if (status === 'error') throw new Error('network');
  return { status };
});
const check = async (embed, thumb) => (await gateway(embed, thumb).check([URL_A])).get(URL_A);

test('公開中なら available', async () => assert.equal(await check(200, 200), 'available'));
test('oEmbed が拒否しサムネも無ければ unavailable', async () => {
  assert.equal(await check(403, 404), 'unavailable');
  assert.equal(await check(404, 404), 'unavailable');
});
test('埋め込み禁止だけ(サムネあり)なら非公開とみなさない', async () => assert.equal(await check(401, 200), 'available'));
test('混雑や通信エラーは unknown', async () => {
  assert.equal(await check(429, 404), 'unknown');
  assert.equal(await check('error', 404), 'unknown');
  assert.equal(await check(403, 'error'), 'unknown');
});
test('YouTube 以外のURLは調べず unknown', async () => {
  const result = await gateway(403, 404).check(['https://example.com/x']);
  assert.equal(result.get('https://example.com/x'), 'unknown');
});
