/**
 * @module usecase/run-atomically
 * @description 複数の書き込みを「全部反映」か「まったく変わらない」のどちらかにする。
 *
 * deps.atomically がある環境 (D1 Worker) では、work の中の書き込みを溜めて最後に一括実行する。
 * 無い環境 (InMemory / D1 REST) では、そのまま順に実行する。
 *
 * work の中の約束:
 *   - 書き込みは最後にまとめて実行されるので、書いた結果を読み直さない。
 *   - insert の id や変更行数は使えない。必要な値は work の外で先に求める。
 */

/**
 * @template T
 * @template {object} D
 * @param {D & { atomically?: (work: (tx: any) => Promise<any>) => Promise<any> }} deps
 * @param {(tx: D) => Promise<T>} work
 * @returns {Promise<T>}
 */
export async function runAtomically(deps, work) {
  return deps.atomically ? deps.atomically(work) : work(deps);
}
