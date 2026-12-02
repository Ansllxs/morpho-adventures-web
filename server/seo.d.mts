export function resolveOrigin(env: Record<string, string>, requestHost: string): string
export function publishedTourPaths(env: Record<string, string>): Promise<string[]>
export function sitemapXml(origin: string, paths: string[]): string
export function robotsTxt(origin: string): string
