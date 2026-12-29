const origin = 'https://y211719168.github.io'
const site = 'https://ye1f.xin'
const comments = 'https://ye1f-twikoo.y211719168.workers.dev'

export default {
  async fetch(request) {
    const url = new URL(request.url)
    if (url.hostname !== 'ye1f.xin') return new Response(null, {status: 404})
    if (url.protocol !== 'https:') return Response.redirect(site + url.pathname + url.search, 308)
    if (!['GET', 'HEAD'].includes(request.method)) {
      return new Response(null, {status: 405, headers: {Allow: 'GET, HEAD'}})
    }

    // Forward only the public path and asset version. Never forward cookies or credentials.
    const target = new URL(origin)
    target.pathname = url.pathname
    const asset = /\.(?:css|js|woff2?|ttf|svg|avif|webp|ico|png|gif|jpe?g)$/i.test(url.pathname)
    if (asset && url.searchParams.has('v')) target.searchParams.set('v', url.searchParams.get('v'))
    const ttl = asset ? 86400 : 120
    const upstream = await fetch(target, {
      method: request.method, redirect: 'manual',
      cf: {cacheEverything: true, cacheTtlByStatus: {'200': ttl, '300-599': -1}}
    })
    const headers = new Headers(upstream.headers)
    headers.delete('set-cookie')
    if (headers.has('location')) {
      const next = new URL(headers.get('location'), target)
      if (next.origin !== origin) return new Response(null, {status: 502})
      headers.set('location', site + next.pathname + url.search)
    }
    headers.set('cache-control', upstream.status === 200
      ? 'public, max-age=' + (asset ? 3600 : 60)
      : 'no-store')
    let body = upstream.body
    // Keep GitHub Pages usable on its original URL. Only rewrite the custom domain copy.
    if (/^(?:text\/html|application\/(?:atom\+)?xml|text\/xml)\b/i.test(headers.get('content-type') || '')) {
      for (const key of ['content-length', 'content-encoding', 'etag', 'last-modified']) headers.delete(key)
      if (body) body = (await upstream.text()).replaceAll(origin + '/', site + '/')
        .replaceAll(comments, 'https://comment.ye1f.xin')
    }
    return new Response(body, {status: upstream.status, headers})
  }
}
