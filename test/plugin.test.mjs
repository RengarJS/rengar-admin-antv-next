import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getPluginBaseUrl } from '../src/utils/plugin.ts'

const origin = 'https://admin.example.com'

test('使用真实 API 地址，支持本机调试及同源 API', () => {
  assert.equal(getPluginBaseUrl('https://api.example.com/api/', origin), 'https://api.example.com/api/plugin')
  assert.equal(getPluginBaseUrl('http://127.0.0.1:8000', origin), 'http://127.0.0.1:8000/plugin')
  assert.equal(getPluginBaseUrl('/api/', origin), 'https://admin.example.com/api/plugin')
  for (const url of ['http://api.example.com', 'https://user:password@example.com', 'https://example.com?key=secret']) {
    assert.throws(() => getPluginBaseUrl(url, origin))
  }
})
