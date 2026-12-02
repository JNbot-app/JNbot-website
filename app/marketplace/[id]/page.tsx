import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowUpRight } from "lucide-react"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import PageHero from "@/components/page-hero"
import ShareArt from "@/components/marketplace/share-art"
import { CardGrid, ShareCard } from "@/components/marketplace/market-card"
import { KINDS, getMarket, getServers, getShare, serverNamesOf, shareDescription, type ShareListing } from "@/lib/marketplace"

type Props = { params: { id: string } }

export async function generateStaticParams() {
  return (await getMarket()).map(({ id }) => ({ id }))
}

async function load(id: string) {
  const share = await getShare(id)
  if (!share) notFound()
  const servers = await getServers()
  return { share, servers, description: shareDescription(share.listing, serverNamesOf(share.listing, servers)) }
}

const pageTitle = ({ kind, title }: ShareListing) =>
  kind === "profile" ? `${title} Minecraft Bot Profile` : `${title}: Minecraft Bot ${KINDS[kind].label}`

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { share, description } = await load(params.id)
  const title = pageTitle(share.listing)
  const url = `/marketplace/${share.id}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", url, title, description, ...(share.banner && { images: [share.banner] }) },
    twitter: { card: share.banner ? "summary_large_image" : "summary", title, description },
  }
}

const formatDate = (date: Date) => date.toLocaleDateString("en", { year: "numeric", month: "short", day: "numeric" })

export default async function SharePage({ params }: Props) {
  const { share, servers, description } = await load(params.id)
  const { listing } = share
  const updated = new Date(share.updatedAt)
  const serverIds = listing.kind === "profile" && listing.serverId ? [listing.serverId] : listing.servers
  const serverLinks = serverIds.map((id) => ({ id, ...(servers.get(id) ?? { slug: id, name: id }) }))
  // A single plugin's only item is the plugin itself, and a chain's steps already name its plugins.
  const showItems =
    listing.kind !== "chain" && listing.items.some((item) => item.name !== listing.title || item.description !== listing.description)

  // Other shares for the same server, else of the same kind.
  const others = (await getMarket()).filter((other) => other.id !== share.id && other.listing.kind !== "profile")
  const sameServer = others.filter((other) => other.listing.servers.some((id) => serverIds.includes(id)))
  const related = (sameServer.length ? sameServer : others.filter((other) => other.listing.kind === listing.kind)).slice(0, 4)
  const relatedTitle =
    sameServer.length && serverLinks.length ? `More for ${serverLinks[0].name}` : `More ${KINDS[listing.kind].plural.toLowerCase()}`

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: listing.title,
    description,
    url: `https://jnbot.netlify.app/marketplace/${share.id}`,
    applicationCategory: "GameApplication",
    applicationSubCategory: `JNbot ${KINDS[listing.kind].label}`,
    operatingSystem: "Windows, macOS, Linux",
    softwareRequirements: `JNbot ${listing.minAppVersion} or newer`,
    author: { "@type": "Person", name: listing.publisherName },
    datePublished: new Date(share.createdAt).toISOString(),
    dateModified: updated.toISOString(),
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    ...(share.banner && { image: share.banner }),
  }

  return (
    <>
      <Navbar />
      <main id="main-content">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        <PageHero
          eyebrow={[
            { label: "Marketplace", href: "/marketplace" },
            listing.kind === "profile"
              ? { label: "Servers", href: "/marketplace#servers" }
              : { label: KINDS[listing.kind].plural, href: `/marketplace#${listing.kind}` },
          ]}
          title={listing.title}
        >
          {listing.description || undefined}
        </PageHero>
        <div className="wrap share-layout">
          {share.banner && (
            <div className="share-media">
              <ShareArt share={share} eager />
            </div>
          )}
          <aside className="share-aside" aria-label="Install">
            <a className="btn btn-primary" href={`jnbot://share/${share.id}`}>
              Open in JNbot
            </a>
            <Link className="btn btn-secondary" href="/download">
              Download JNbot <ArrowUpRight size={15} />
            </Link>
            <dl className="share-facts">
              <div>
                <dt>Type</dt>
                <dd>{KINDS[listing.kind].label}</dd>
              </div>
              <div>
                <dt>By</dt>
                <dd>{listing.publisherName}</dd>
              </div>
              <div>
                <dt>{serverLinks.length === 1 ? "Server" : "Servers"}</dt>
                <dd>
                  {serverLinks.length
                    ? serverLinks.map((server, index) => (
                        <span key={server.id}>
                          {index > 0 && ", "}
                          <Link href={`/marketplace/servers/${server.slug}`}>{server.name}</Link>
                        </span>
                      ))
                    : "Any"}
                </dd>
              </div>
              <div>
                <dt>Needs</dt>
                <dd>JNbot {listing.minAppVersion}+</dd>
              </div>
              <div>
                <dt>Updated</dt>
                <dd>
                  <time dateTime={updated.toISOString()}>{formatDate(updated)}</time>
                </dd>
              </div>
            </dl>
            <p className="share-note">
              JNbot shows everything inside before installing. Check your server&apos;s rules before running a bot.
            </p>
          </aside>
          <div className="share-content">
            {showItems && (
              <section>
                <h2>Contents</h2>
                <ul className="share-rows">
                  {listing.items.map((item, index) => (
                    <li key={index}>
                      <strong>{item.name}</strong>
                      {item.description && <p>{item.description}</p>}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {listing.details.map((section, index) => (
              <section key={index}>
                <h2>{section.title === listing.title ? "Details" : section.title}</h2>
                <dl className="share-rows share-details">
                  {section.rows.filter((row) => row.value !== listing.title).map((row, rowIndex) => (
                    <div key={rowIndex}>
                      <dt>{row.label}</dt>
                      <dd>{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
            {!!listing.stripped?.length && (
              <p className="share-note">Not included: {listing.stripped.join(", ")}.</p>
            )}
          </div>
        </div>
        {related.length > 0 && (
          <section className="wrap market-related" aria-labelledby="related-title">
            <h2 id="related-title">{relatedTitle}</h2>
            <CardGrid>
              {related.map((other) => (
                <ShareCard key={other.id} share={other} servers={servers} />
              ))}
            </CardGrid>
          </section>
        )}
      </main>
      <Footer />
    </>
  )
}
