import { cache } from "react"

// Mirrors the share contract in JNbot-desktop (src/common/share.ts); only what the pages show.
export const SHARE_ORIGIN = "https://share.jnbot.workers.dev"

export type ShareKind = "plugin" | "bundle" | "profile" | "chain" | "trigger"

export const KINDS: Record<ShareKind, { label: string; plural: string; blurb: string }> = {
  profile: { label: "Profile", plural: "Profiles", blurb: "Server setups with their plugins and settings ready to go." },
  plugin: { label: "Plugin", plural: "Plugins", blurb: "Scripts that give your bots new tasks." },
  chain: { label: "Chain", plural: "Chains", blurb: "Plugins that run one after another on your alts." },
  trigger: { label: "Trigger", plural: "Triggers", blurb: "Rules that react to game events for you." },
  bundle: { label: "Plugin bundle", plural: "Bundles", blurb: "Several plugins shared together as one install." },
}

export interface ShareListing {
  kind: ShareKind
  title: string
  description: string
  items: { name: string; type?: string; description?: string }[]
  stripped?: string[]
  details: { title: string; rows: { label: string; value: string }[] }[]
  minAppVersion: string
  servers: string[]
  publisherName: string
  color?: string
  bannerUrl?: string
  serverId?: string
}

export interface MarketShare {
  id: string
  listing: ShareListing
  banner?: string
  createdAt: number
  updatedAt: number
}

interface MarketRecord {
  id: string
  revision: string
  listing: string
  hasBanner: boolean
  createdAt: number
  updatedAt: number
}

/** Every reviewed marketplace share, fetched once per build. Fails the build rather than dropping the pages. */
export const getMarket = cache(async (): Promise<MarketShare[]> => {
  const response = await fetch(`${SHARE_ORIGIN}/api/market`)
  if (!response.ok) throw new Error(`Marketplace fetch failed: ${response.status}`)
  const { entries } = (await response.json()) as { entries: MarketRecord[] }
  return entries
    .map(({ id, revision, listing, hasBanner, createdAt, updatedAt }) => {
      const parsed = JSON.parse(listing) as ShareListing
      const banner = hasBanner ? `${SHARE_ORIGIN}/api/s/${id}/banner/${revision}` : parsed.bannerUrl
      return { id, listing: parsed, banner, createdAt, updatedAt }
    })
    .sort((a, b) => a.listing.title.localeCompare(b.listing.title))
})

export const getShare = async (id: string) => (await getMarket()).find((share) => share.id === id)

export interface MarketServer {
  /** URL part of /marketplace/servers/<slug>. */
  slug: string
  name: string
  address?: string
  /** The official profile share that sets JNbot up for this server. */
  profile?: MarketShare
}

const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

/** Servers by server id: one per profile share, plus ids shares target without a profile. */
export const getServers = cache(async (): Promise<Map<string, MarketServer>> => {
  const shares = await getMarket()
  const servers = new Map<string, MarketServer>()
  for (const share of shares) {
    const { kind, serverId, title, details } = share.listing
    if (kind !== "profile" || !serverId) continue
    const address = details.flatMap((section) => section.rows).find((row) => row.label === "Server")?.value
    servers.set(serverId, { slug: slugify(title) || serverId, name: title, address, profile: share })
  }
  for (const id of shares.flatMap((share) => share.listing.servers)) {
    if (!servers.has(id)) servers.set(id, { slug: id, name: id })
  }
  return servers
})

export const serverNamesOf = (listing: ShareListing, servers: Map<string, MarketServer>) =>
  listing.servers.map((id) => servers.get(id)?.name ?? id)

const plural = (count: number, word: string) => (count ? `${count} ${word}${count === 1 ? "" : "s"}` : "")

/** One short line of what is inside, same as the app's cards. */
export function shareSummary({ kind, items, details }: ShareListing): string {
  const rows = details.flatMap((section) => section.rows)
  switch (kind) {
    case "plugin":
      return ""
    case "bundle":
      return plural(items.length, "plugin")
    case "profile":
      return plural(items.length, "script")
    case "chain":
      return plural(rows.filter((row) => /^Step \d+$/.test(row.label)).length, "step")
    case "trigger": {
      const when = rows.find((row) => row.label === "When")?.value.split(" — ")[0]
      return details.length > 1 ? plural(details.length, "rule") : when ? `When: ${when}` : ""
    }
  }
}

/** Search-friendly description: the publisher's text, or a generated one when it is empty. */
export function shareDescription({ kind, title, description, items }: ShareListing, servers: string[]): string {
  const text = description.trim().replace(/\s+/g, " ")
  if (text) return text.length > 160 ? `${text.slice(0, 157)}…` : text
  const what = kind === "profile" ? `JNbot profile for ${title}` : `${title}, a JNbot ${KINDS[kind].label.toLowerCase()}`
  const where = servers.length ? ` for ${servers.join(", ")}` : ""
  const inside = items.length ? ` Includes ${items.slice(0, 3).map((item) => item.name).join(", ")}.` : ""
  return `${what}${kind === "profile" ? "" : where}. Free Minecraft bot automation.${inside}`
}
