import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { generateAppPlugin } from '../src/utils/plugin.ts'

const template = readFileSync(new URL('../src/assets/rengar-server-plugin.js.txt', import.meta.url), 'utf8')
const origin = 'https://admin.example.com'

test('生成可导入的五平台插件并使用当前服务地址解析歌曲', async () => {
  const script = generateAppPlugin(template, 'https://api.example.com/api/', origin)
  const { default: plugin } = await import(`data:text/javascript;base64,${Buffer.from(script).toString('base64')}`)
  assert.equal(plugin.manifest.apiVersion, 1)
  assert.deepEqual(
    plugin.manifest.providers.map((provider) => provider.id),
    ['tx', 'wy', 'kg', 'kw', 'mg'],
  )
  for (const method of ['search', 'discover', 'playlistDetail', 'rankDetail', 'lyrics', 'resolve']) {
    assert.equal(typeof plugin[method], 'function')
  }
  const result = await plugin.resolve(
    {
      request({ url }) {
        assert.equal(url, 'https://api.example.com/api/plugin/music/url?source=tx&songId=a%2Bb&quality=320k')
        return { status: 200, body: JSON.stringify({ code: 200, data: { url: 'https://example.com/music.mp3' } }) }
      },
    },
    { provider: 'tx', id: 'a+b', quality: '320k' },
  )
  assert.deepEqual(result, { url: 'https://example.com/music.mp3' })
})

test('支持本机调试及同源 API，拒绝不符合 App 协议的地址', () => {
  assert.ok(generateAppPlugin(template, 'http://127.0.0.1:8000', origin).includes('http://127.0.0.1:8000/plugin'))
  assert.ok(generateAppPlugin(template, '/api/', origin).includes('https://admin.example.com/api/plugin'))
  for (const url of ['http://api.example.com', 'https://user:password@example.com', 'https://example.com?key=secret']) {
    assert.throws(() => generateAppPlugin(template, url, origin))
  }
})
