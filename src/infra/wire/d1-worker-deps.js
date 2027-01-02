/**
 * @module infra/wire/d1-worker-deps
 * @description D1 Worker バインディングから Repository 群を組み立てる。
 */

import {
  D1WorkerClient,
  D1BatchingClient,
  D1ChannelRepository,
  D1ArtistRepository,
  D1SongRepository,
  D1StreamRepository,
  D1StreamSongRepository,
  D1SongChannelStatsRepository,
  D1TimestampRepository,
  D1SongRequestRepository,
  D1RateLimitStore,
} from '../d1-worker/index.js';
import { SystemClock } from '../clock/system-clock.js';
import { FetchSpreadsheetGateway } from '../spreadsheet/fetch-spreadsheet-gateway.js';

/** @param {any} client - D1WorkerClient または D1BatchingClient */
function createRepositories(client) {
  return {
    channels: new D1ChannelRepository(client),
    artists: new D1ArtistRepository(client),
    songs: new D1SongRepository(client),
    streams: new D1StreamRepository(client),
    streamSongs: new D1StreamSongRepository(client),
    stats: new D1SongChannelStatsRepository(client),
    timestamps: new D1TimestampRepository(client),
    songRequests: new D1SongRequestRepository(client),
    rateLimits: new D1RateLimitStore(client),
  };
}

/**
 * @param {object} env - Cloudflare Pages Functions env (DB バインディング必須)
 */
export function createD1WorkerDeps(env) {
  if (!env?.DB) {
    throw new Error('D1 binding DB is missing');
  }

  const client = new D1WorkerClient(env.DB);
  const clock = new SystemClock();
  const others = { spreadsheet: new FetchSpreadsheetGateway(), clock };
  return {
    ...createRepositories(client),
    ...others,
    /**
     * work の中の書き込みを、全部成功か全部取り消しにする (usecase/run-atomically.js)。
     *
     * @template T
     * @param {(tx: object) => Promise<T>} work
     * @returns {Promise<T>}
     */
    async atomically(work) {
      const batching = new D1BatchingClient(client);
      const result = await work({ ...createRepositories(batching), ...others });
      await batching.commit();
      return result;
    },
  };
}
