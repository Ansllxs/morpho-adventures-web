import { publishedTourPaths, resolveOrigin, sitemapXml } from '../server/seo.mjs'

export default async function handler(request, response) {
  const host = `${request.headers['x-forwarded-proto'] || 'https'}://${request.headers['x-forwarded-host'] || request.headers.host}`
  const origin = resolveOrigin(process.env, host)
  const tours = await publishedTourPaths(process.env)
  response.setHeader('Content-Type', 'application/xml; charset=utf-8')
  response.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=600')
  response.status(200).send(sitemapXml(origin, tours))
}
