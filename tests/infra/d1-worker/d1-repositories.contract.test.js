/**
 * @module tests/infra/d1-worker/d1-repositories.contract.test
 * @description D1 Worker Repository 実装を共通 Contract テストで検証する。
 *
 * node:sqlite を D1 互換アダプタで包み、実際の SQL を実行して振る舞いを確認する。
 */

import { describe } from 'node:test';

import { D1WorkerClient } from '../../../src/infra/d1-worker/d1-worker-client.js';
import { D1ArtistRepository } from '../../../src/infra/d1-worker/d1-artist-repository.js';
import { D1ChannelRepository } from '../../../src/infra/d1-worker/d1-channel-repository.js';
import { D1SongRepository } from '../../../src/infra/d1-worker/d1-song-repository.js';
import { D1StreamRepository } from '../../../src/infra/d1-worker/d1-stream-repository.js';
import { D1StreamSongRepository } from '../../../src/infra/d1-worker/d1-stream-song-repository.js';
import { D1SongChannelStatsRepository } from '../../../src/infra/d1-worker/d1-song-channel-stats-repository.js';
import { createSqliteD1 } from './sqlite-d1.js';

import { runArtistRepositoryContract } from '../../contract/artist-repository.contract.js';
import { runChannelRepositoryContract } from '../../contract/channel-repository.contract.js';
import { runSongRepositoryContract } from '../../contract/song-repository.contract.js';
import { runStreamRepositoryContract } from '../../contract/stream-repository.contract.js';
import { runStreamSongRepositoryContract } from '../../contract/stream-song-repository.contract.js';
import { runSongChannelStatsRepositoryContract } from '../../contract/song-channel-stats-repository.contract.js';

/**
 * @param {new (client: D1WorkerClient) => any} RepoClass
 * @param {{ seedChannels?: boolean }} [options]
 */
function d1Factory(RepoClass, options = {}) {
  return async () => {
    const { db, close } = createSqliteD1(options);
    const client = new D1WorkerClient(db);
    return { repo: new RepoClass(client), cleanup: async () => close() };
  };
}

describe('D1Worker Repository contract', () => {
  runArtistRepositoryContract('D1ArtistRepository', d1Factory(D1ArtistRepository));
  runChannelRepositoryContract('D1ChannelRepository', d1Factory(D1ChannelRepository, { seedChannels: true }));
  runSongRepositoryContract('D1SongRepository', d1Factory(D1SongRepository));
  runStreamRepositoryContract('D1StreamRepository', d1Factory(D1StreamRepository));
  runStreamSongRepositoryContract('D1StreamSongRepository', d1Factory(D1StreamSongRepository));
  runSongChannelStatsRepositoryContract('D1SongChannelStatsRepository', d1Factory(D1SongChannelStatsRepository));
});
