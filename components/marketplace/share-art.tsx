import type { CSSProperties } from "react"
import { Package, Puzzle, Server, Workflow, Zap, type LucideIcon } from "lucide-react"
import type { MarketShare, ShareKind } from "@/lib/marketplace"

const KIND_ICONS: Record<ShareKind, LucideIcon> = {
  plugin: Puzzle,
  bundle: Package,
  profile: Server,
  chain: Workflow,
  trigger: Zap,
}

/** Banner image (server logos uncropped), or a tile tinted with the share's colour. */
export default function ShareArt({ share, eager }: { share: MarketShare; eager?: boolean }) {
  const { banner, listing } = share
  const logo = listing.kind === "profile"
  if (banner) {
    return (
      <img
        className={logo ? "share-art share-art-logo" : "share-art"}
        src={banner}
        alt=""
        loading={eager ? "eager" : "lazy"}
        referrerPolicy="no-referrer"
      />
    )
  }
  const Icon = KIND_ICONS[listing.kind]
  return (
    <div
      className="share-art share-art-tile"
      style={listing.color ? ({ "--tone": listing.color } as CSSProperties) : undefined}
      aria-hidden="true"
    >
      <Icon size={30} strokeWidth={1.6} />
    </div>
  )
}
