import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { attachAvailability } from '../../src/usecase/generate-static-data.js';
import { formatStaticDataFiles } from '../../src/adapter/presenter/static-data-presenter.js';

const dataset = () => ({ channels: { new: { streams: [
  { index: 1, url: 'u/public', songs: [] },
  { index: 2, url: 'u/private', songs: [] },
  { index: 3, url: 'u/error', songs: [] },
  { index: 4, url: '', songs: [] },
] } } });
const videoAvailability = { check: async () => new Map([['u/public', 'available'], ['u/private', 'unavailable'], ['u/error', 'unknown']]) };
const flags = (d) => d.channels.new.streams.map((s) => !!s.unavailable);

describe('attachAvailability', () => {
  it('開けない枠だけに印を付ける', async () => {
    const d = dataset();
    await attachAvailability({ videoAvailability }, d);
    assert.deepEqual(flags(d), [false, true, false, false]);
  });

  it('判定できなければ前回の状態を引き継ぎ、公開に戻った枠は外す', async () => {
    const d = dataset();
    await attachAvailability({ videoAvailability, previousUnavailableUrls: ['u/error', 'u/public'] }, d);
    assert.deepEqual(flags(d), [false, true, true, false]);
  });

  it('調べる手段が無い構成では何もしない', async () => {
    const d = dataset();
    await attachAvailability({}, d);
    assert.deepEqual(flags(d), [false, false, false, false]);
  });

  it('streams.json には開けない枠にだけ unavailable が出る', async () => {
    const d = dataset();
    await attachAvailability({ videoAvailability }, d);
    const { streams } = formatStaticDataFiles({ meta: {}, songs: { channels: {} }, streams: { channels: { new: d.channels.new.streams } } });
    assert.deepEqual(streams.channels.new.map((s) => 'unavailable' in s), [false, true, false, false]);
  });
});
