import type { ReactNode } from "react"
import Link from "next/link"
import ShareArt from "./share-art"
import { serverNamesOf, shareSummary, type MarketServer, type MarketShare } from "@/lib/marketplace"

type CardProps = {
  href: string
  share: MarketShare
  title: string
  description?: string
  meta?: string
}

function Card({ href, share, title, description, meta }: CardProps) {
  return (
    <li>
      <Link href={href} className="market-card">
        <ShareArt share={share} />
        <div className="market-card-body">
          <h3>{title}</h3>
          {description && <p>{description}</p>}
          {meta && <span className="market-meta">{meta}</span>}
        </div>
      </Link>
    </li>
  )
}

export function ShareCard({ share, servers }: { share: MarketShare; servers: Map<string, MarketServer> }) {
  const { listing } = share
  const meta = [shareSummary(listing), serverNamesOf(listing, servers).join(", ")].filter(Boolean).join(" · ")
  return (
    <Card
      href={`/marketplace/${share.id}`}
      share={share}
      title={listing.title}
      description={listing.description}
      meta={meta}
    />
  )
}

/** A server, shown through its profile share. */
export function ServerCard({ server, count }: { server: MarketServer & { profile: MarketShare }; count: number }) {
  return (
    <Card
      href={`/marketplace/servers/${server.slug}`}
      share={server.profile}
      title={server.name}
      description={server.address?.replace(/:25565$/, "")}
      meta={count ? `${count} plugin${count === 1 ? "" : "s"} & automations` : undefined}
    />
  )
}

export function CardGrid({ children }: { children: ReactNode }) {
  return <ul className="market-grid">{children}</ul>
}
