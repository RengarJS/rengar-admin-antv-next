export function generateAppPlugin(template: string, apiUrl: string, origin: string) {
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

  const base = `${url.origin}${url.pathname.replace(/\/+$/, '')}/plugin`
  return template.replace("'__RENGAR_PLUGIN_API_BASE_URL__'", () => JSON.stringify(base))
}
