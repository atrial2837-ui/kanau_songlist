import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { resolveAdminAuthStrict } from '../../../src/adapter/http/resolve-admin-auth-strict.js';

describe('resolveAdminAuthStrict', () => {
  it('true / 1 で strict', () => {
    assert.equal(resolveAdminAuthStrict(true), true);
    assert.equal(resolveAdminAuthStrict('true'), true);
    assert.equal(resolveAdminAuthStrict('1'), true);
  });

  it('未設定 / 空文字 / 不明な値は安全側で strict', () => {
    assert.equal(resolveAdminAuthStrict(undefined), true);
    assert.equal(resolveAdminAuthStrict(null), true);
    assert.equal(resolveAdminAuthStrict(''), true);
    assert.equal(resolveAdminAuthStrict('yes'), true);
  });

  it('false / 0 を明示した場合のみ非 strict', () => {
    assert.equal(resolveAdminAuthStrict(false), false);
    assert.equal(resolveAdminAuthStrict('false'), false);
    assert.equal(resolveAdminAuthStrict('0'), false);
  });
});
