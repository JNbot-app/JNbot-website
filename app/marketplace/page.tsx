import type { Metadata } from "next"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import PageHero from "@/components/page-hero"
import { CardGrid, ServerCard, ShareCard } from "@/components/marketplace/market-card"
import { KINDS, getMarket, getServers, type ShareKind } from "@/lib/marketplace"

const description =
  "Free Minecraft bot plugins, server profiles, chains and triggers for JNbot. Every listing is reviewed before it goes public."

export const metadata: Metadata = {
  title: "Marketplace: Minecraft Bot Plugins & Profiles",
  description,
  alternates: { canonical: "/marketplace" },
  openGraph: { url: "/marketplace", title: "JNbot Marketplace", description },
}

// Profiles are shown as servers, so they are left out here.
const SHARE_KINDS = (Object.keys(KINDS) as ShareKind[]).filter((kind) => kind !== "profile")

export default async function MarketplacePage() {
  const [shares, servers] = await Promise.all([getMarket(), getServers()])
  const serverList = [...servers.entries()]
    .flatMap(([id, server]) => (server.profile ? [{ id, server: { ...server, profile: server.profile } }] : []))
    .sort((a, b) => a.server.name.localeCompare(b.server.name))
  const sections = [
    {
      id: "servers",
      title: "Servers",
      blurb: "Pick your server to get its profile and everything made for it.",
      cards: serverList.map(({ id, server }) => (
        <ServerCard key={id} server={server} count={shares.filter((share) => share.listing.servers.includes(id)).length} />
      )),
    },
    ...SHARE_KINDS.map((kind) => ({
      id: kind,
      title: KINDS[kind].plural,
      blurb: KINDS[kind].blurb,
      cards: shares
        .filter((share) => share.listing.kind === kind)
        .map((share) => <ShareCard key={share.id} share={share} servers={servers} />),
    })),
  ].filter((section) => section.cards.length)

  return (
    <>
      <Navbar />
      <main id="main-content">
        <PageHero eyebrow={[{ label: "Marketplace" }]} title="Marketplace">
          Plugins, profiles and automations made by the community. Every listing is reviewed before it goes public.
        </PageHero>
        <nav className="market-nav" aria-label="Marketplace sections">
          <div className="wrap">
            {sections.map((section) => (
              <a key={section.id} href={`#${section.id}`}>
                {section.title} <span>{section.cards.length}</span>
              </a>
            ))}
          </div>
        </nav>
        <div className="wrap market-layout">
          {sections.map((section) => (
            <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`}>
              <header className="market-section-head">
                <h2 id={`${section.id}-title`}>{section.title}</h2>
                <p>{section.blurb}</p>
              </header>
              <CardGrid>{section.cards}</CardGrid>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </>
  )
}
