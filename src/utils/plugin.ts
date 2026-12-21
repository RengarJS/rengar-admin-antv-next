export function getPluginBaseUrl(apiUrl: string, origin: string) {
  const url = new URL(apiUrl, apiUrl.startsWith('/') ? origin : undefined)
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
  if (
    (url.protocol !== 'https:' && !(url.protocol === 'http:' && local)) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    throw new Error('插件 API 地址无效')
  }

  return `${url.origin}${url.pathname.replace(/\/+$/, '')}/plugin`
}
