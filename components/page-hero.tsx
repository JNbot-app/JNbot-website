import { Fragment, type ReactNode } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

/** A breadcrumb after "JNbot"; the current page has no href. */
export type Crumb = { label: string; href?: string }

export default function PageHero({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string | Crumb[]
  title: ReactNode
  children?: ReactNode
}) {
  return (
    <section className="page-hero">
      <div className="wrap">
        {typeof eyebrow === "string" ? (
          <Link href="/" className="back-link">
            <ArrowLeft size={14} /> JNbot <span>/ {eyebrow}</span>
          </Link>
        ) : (
          <nav aria-label="Breadcrumb" className="back-link breadcrumb">
            <Link href="/">
              <ArrowLeft size={14} /> JNbot
            </Link>
            {eyebrow.map((crumb) => (
              <Fragment key={crumb.label}>
                <span aria-hidden="true">/</span>
                {crumb.href ? (
                  <Link href={crumb.href}>{crumb.label}</Link>
                ) : (
                  <span aria-current="page">{crumb.label}</span>
                )}
              </Fragment>
            ))}
          </nav>
        )}
        <h1>{title}</h1>
        {children && <p>{children}</p>}
      </div>
    </section>
  )
}
