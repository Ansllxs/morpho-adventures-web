import { resolveOrigin, robotsTxt } from '../server/seo.mjs'

export default function handler(request, response) {
  const host = `${request.headers['x-forwarded-proto'] || 'https'}://${request.headers['x-forwarded-host'] || request.headers.host}`
  const origin = resolveOrigin(process.env, host)
  response.setHeader('Content-Type', 'text/plain; charset=utf-8')
  response.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300')
  response.status(200).send(robotsTxt(origin))
}
