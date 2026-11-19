import Link from "next/link"
import { ArrowDown, ArrowUpRight } from "lucide-react"
import AppWindow from "./AppWindow"

/** The first screen: what JNbot is, how to get it, and the app itself. */
export default function AppHero() {
  return (
    <section id="top" className="app-hero">
      <div className="app-hero-sky" aria-hidden="true">
        <span className="stars stars-far" />
        <span className="stars stars-near" />
      </div>
      <div className="wrap app-hero-copy">
        <h1>
          <span>Let bots do the</span> <span>Minecraft grind.</span>
        </h1>
        <p className="lede">A free desktop app that runs scripts on all your Minecraft accounts at once.</p>
        <div className="actions">
          <Link href="/download" className="btn btn-primary btn-lg">
            Download JNbot <ArrowUpRight size={18} />
          </Link>
          <a href="#scripts" className="text-link">
            See what it does <ArrowDown size={16} />
          </a>
        </div>
        <p className="app-hero-platforms">Windows · macOS · Linux · Android</p>
      </div>
      <div className="app-hero-window">
        <AppWindow />
      </div>
    </section>
  )
}
