/**
 * @module infra/d1-worker/d1-batching-client
 * @description 書き込みを溜めておき、commit() で 1 つのトランザクションとして実行するクライアント。
 *
 * D1 は BEGIN / COMMIT を使えないが、batch() は全文成功か全文取り消しになる。
 * D1WorkerClient と同じ形なので、既存の Repository をそのまま載せられる。
 *
 * 読み取りはその場で実行する（溜めた書き込みは見えない）。
 *
 * @typedef {import('./d1-worker-client.js').D1WorkerClient} D1WorkerClient
 */

export class D1BatchingClient {
  /** @param {D1WorkerClient} client */
  constructor(client) {
    this._client = client;
    /** @type {any[]} */
    this._pending = [];
    // Repository には client.db.prepare / batch を直接使うものがあるため、同じ形で受ける
    this.db = {
      /** @param {string} sql */
      prepare: (sql) => client.db.prepare(sql),
      /** @param {any[]} statements */
      batch: async (statements) => {
        this._pending.push(...statements);
        return [];
      },
    };
  }

  /** @param {string} sql @param {...*} bindings */
  query(sql, ...bindings) {
    return this._client.query(sql, ...bindings);
  }

  /** @param {string} sql @param {...*} bindings */
  queryFirst(sql, ...bindings) {
    return this._client.queryFirst(sql, ...bindings);
  }

  /**
   * 実行せずに溜める。last_row_id / changes は commit するまで決まらないので返さない。
   *
   * @param {string} sql
   * @param {...*} bindings
   */
  async run(sql, ...bindings) {
    const stmt = this._client.db.prepare(sql);
    this._pending.push(bindings.length ? stmt.bind(...bindings) : stmt);
    return { success: true, meta: {} };
  }

  /** 溜めた書き込みを一括実行する。1 つでも失敗すれば、すべて取り消される。 */
  async commit() {
    const statements = this._pending;
    this._pending = [];
    if (statements.length) await this._client.db.batch(statements);
  }
}
