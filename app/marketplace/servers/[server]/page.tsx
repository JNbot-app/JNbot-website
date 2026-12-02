import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowUpRight } from "lucide-react"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import PageHero from "@/components/page-hero"
import ShareArt from "@/components/marketplace/share-art"
import { CardGrid, ShareCard } from "@/components/marketplace/market-card"
import { getMarket, getServers } from "@/lib/marketplace"

type Props = { params: { server: string } }

export async function generateStaticParams() {
  return [...(await getServers()).values()].map(({ slug }) => ({ server: slug }))
}

async function load(slug: string) {
  const [shares, servers] = await Promise.all([getMarket(), getServers()])
  const entry = [...servers.entries()].find(([, server]) => server.slug === slug)
  if (!entry) notFound()
  const [id, server] = entry
  const addons = shares.filter((share) => share.listing.kind !== "profile")
  return {
    server,
    servers,
    made: addons.filter((share) => share.listing.servers.includes(id)),
    anywhere: addons.filter((share) => !share.listing.servers.length),
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { server, made } = await load(params.server)
  const title = `${server.name} Minecraft Bot: Plugins & Automations`
  const description = `Automate ${server.name} with JNbot: a ready-made server profile${
    made.length ? ` and ${made.length} plugins and automations made for it` : ""
  }. Free and reviewed.`
  const url = `/marketplace/servers/${server.slug}`
  const image = server.profile?.banner
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { url, title, description, ...(image && { images: [image] }) },
  }
}

export default async function ServerPage({ params }: Props) {
  const { server, servers, made, anywhere } = await load(params.server)
  const { profile } = server
  const sections = [
    { id: "made", title: `Made for ${server.name}`, shares: made },
    { id: "anywhere", title: "Works on every server", shares: anywhere },
  ].filter((section) => section.shares.length)

  return (
    <>
      <Navbar />
      <main id="main-content">
        <PageHero
          eyebrow={[
            { label: "Marketplace", href: "/marketplace" },
            { label: "Servers", href: "/marketplace#servers" },
          ]}
          title={server.name}
        >
          {server.address && <span className="mono">{server.address.replace(/:25565$/, "")}</span>}
        </PageHero>
        <div className="wrap market-layout">
          {profile && (
            <section className="server-profile" aria-labelledby="profile-title">
              <ShareArt share={profile} eager />
              <div>
                <h2 id="profile-title">Server profile</h2>
                <p>
                  Sets JNbot up for {server.name}
                  {profile.listing.items.length > 0 && (
                    <> with {profile.listing.items.map((item) => item.name).join(", ")}</>
                  )}
                  .
                </p>
                <div className="server-profile-actions">
                  <a className="btn btn-primary" href={`jnbot://share/${profile.id}`}>
                    Open in JNbot
                  </a>
                  <Link className="btn btn-secondary" href={`/marketplace/${profile.id}`}>
                    View profile <ArrowUpRight size={15} />
                  </Link>
                </div>
              </div>
            </section>
          )}
          {sections.map((section) => (
            <section key={section.id} aria-labelledby={`${section.id}-title`}>
              <header className="market-section-head">
                <h2 id={`${section.id}-title`}>{section.title}</h2>
              </header>
              <CardGrid>
                {section.shares.map((share) => (
                  <ShareCard key={share.id} share={share} servers={servers} />
                ))}
              </CardGrid>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </>
  )
}
