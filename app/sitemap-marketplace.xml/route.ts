import { getMarket, getServers } from "@/lib/marketplace"

export const dynamic = "force-static"

const SITE = "https://jnbot.netlify.app"

export async function GET() {
  const [shares, servers] = await Promise.all([getMarket(), getServers()])
  const latest = Math.max(0, ...shares.map((share) => share.updatedAt))
  const url = (path: string, updated: number) =>
    `  <url><loc>${SITE}${path}</loc><lastmod>${new Date(updated).toISOString()}</lastmod></url>`
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[
  url("/marketplace", latest),
  ...[...servers.values()].map((server) => url(`/marketplace/servers/${server.slug}`, latest)),
  ...shares.map((share) => url(`/marketplace/${share.id}`, share.updatedAt)),
].join("\n")}
</urlset>
`
  return new Response(xml, { headers: { "content-type": "application/xml" } })
}
