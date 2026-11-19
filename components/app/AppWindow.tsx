"use client"

import { useEffect, useRef, useState } from "react"
import {
  Bot, ChevronDown, Cloud, Gamepad2, Globe, House, MessageSquare, Minus, Play, Puzzle, Server, Settings, Square,
  Store, Users, Workflow, X, Zap, type LucideIcon,
} from "lucide-react"
import Face, { FACES } from "./Face"
import { asset } from "@/lib/site"

/**
 * The JNbot desktop app, drawn in HTML from the app's own Gold theme and
 * navigation. It is an illustration: nothing in it is focusable.
 */

type NavEntry = { icon: LucideIcon; label: string; active?: boolean } | { group: string }
const NAV: NavEntry[] = [
  { icon: House, label: "Dashboard", active: true },
  { group: "Botting" },
  { icon: Users, label: "Accounts" },
  { icon: Bot, label: "Bot" },
  { icon: Puzzle, label: "Plugins" },
  { icon: Zap, label: "Triggers" },
  { group: "Minecraft" },
  { icon: Gamepad2, label: "Launcher" },
  { icon: Server, label: "MC Server" },
  { icon: MessageSquare, label: "Discord" },
  { group: "Advanced" },
  { icon: Workflow, label: "MCP" },
  { icon: Cloud, label: "Remote" },
  { icon: Globe, label: "Proxy" },
  { icon: Store, label: "Marketplace" },
]

type Account = { name: string; face: keyof typeof FACES; doing: string[]; state: "online" | "joining" }
const BOTS: Account[] = [
  { name: "OreSeeker", face: "amber", doing: ["Mining diamond ore", "Walking to vein", "Mining iron ore"], state: "online" },
  { name: "Kit_Kollector", face: "fox", doing: ["Collecting kits", "Opening chest", "Stashing items"], state: "online" },
  { name: "Afk_Andy", face: "ash", doing: ["AFK in spawn"], state: "online" },
  { name: "Wheatley", face: "moss", doing: ["Harvesting wheat", "Replanting seeds", "Harvesting wheat"], state: "online" },
  { name: "Snowfall_22", face: "snow", doing: ["Joining server"], state: "joining" },
]

const SCRIPTS = [
  { name: "Kit collector", icon: "/minecraft/items/chest.png", bots: 12, speed: 0.9 },
  { name: "Farm wheat", icon: "/minecraft/items/wheat.png", bots: 4, speed: 0.55 },
  { name: "Alt scanner", icon: "/minecraft/items/clock.png", bots: 1, speed: 1.4 },
]

const QUICK = [
  { name: "GKit upgrader", icon: "/minecraft/items/diamond.png", line: "All accounts" },
  { name: "AFK", icon: "/minecraft/items/clock.png", line: "6 accounts" },
  { name: "Book sorter", icon: "/minecraft/items/book.png", line: "BookBot" },
  { name: "Mine diamonds", icon: "/minecraft/diamond_pickaxe.png", line: "Plugin · OreSeeker" },
]

const LOG = [
  ["Kit_Kollector", "Collected kit Daily"],
  ["OreSeeker", "Found 4 diamond ore"],
  ["Wheatley", "Harvested 64 wheat"],
  ["Snowfall_22", "Joined play.blockvale.net"],
  ["Kit_Kollector", "Collected kit Weekly"],
  ["Afk_Andy", "Still online · 6h 12m"],
]

const pad = (n: number) => String(n).padStart(2, "0")
const clock = (s: number) => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`

export default function AppWindow() {
  const root = useRef<HTMLDivElement>(null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let visible = true
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting })
    if (root.current) observer.observe(root.current)
    const timer = window.setInterval(() => {
      if (visible && !motion.matches && !document.hidden) setTick((t) => t + 1)
    }, 1000)
    return () => { window.clearInterval(timer); observer.disconnect() }
  }, [])

  const online = 18 + (Math.floor(tick / 7) % 2)
  const kits = 214 + Math.floor(tick / 3)
  const nextKit = 252 - (tick % 252)
  const playtime = 6 * 3600 + 41 * 60 + tick
  const step = Math.floor(tick / 3)
  const log = Array.from({ length: 3 }, (_, i) => ({ id: step + i, entry: LOG[(step + i) % LOG.length] }))

  return (
    <div
      ref={root}
      className="app-window"
      role="img"
      aria-label="The JNbot desktop app: a dashboard with online bots, running scripts and a live log."
    >
      <div className="aw-inner" aria-hidden="true">
        <div className="aw-titlebar">
          <span className="aw-brand">
            <img src={asset("/icon.png")} width={18} height={18} alt="" />
            JNbot
          </span>
          <span className="aw-profile">
            <span className="aw-dot" />
            Survival · play.blockvale.net
            <ChevronDown size={13} />
          </span>
          <span className="aw-controls">
            <Minus size={14} />
            <Square size={11} />
            <X size={14} />
          </span>
        </div>

        <div className="aw-body">
          <nav className="aw-nav">
            {NAV.map((entry, i) =>
              "group" in entry ? (
                <span key={i} className="aw-group">{entry.group}</span>
              ) : (
                <span key={i} className="aw-link" data-active={entry.active ? "" : undefined}>
                  <entry.icon size={16} />
                  <span>{entry.label}</span>
                </span>
              ),
            )}
            <span className="aw-link aw-settings">
              <Settings size={16} />
              <span>Settings</span>
            </span>
          </nav>

          <div className="aw-main">
            <div className="aw-stats">
              <div className="aw-stat">
                <span>Online bots</span>
                <strong>{online}<small> / 24</small></strong>
              </div>
              <div className="aw-stat">
                <span>Kits collected today</span>
                <strong>{kits}</strong>
              </div>
              <div className="aw-stat">
                <span>Next GKit</span>
                <strong className="aw-amber">{clock(nextKit)}</strong>
              </div>
              <div className="aw-stat">
                <span>Playtime today</span>
                <strong>{Math.floor(playtime / 3600)}h {pad(Math.floor(playtime / 60) % 60)}m</strong>
              </div>
            </div>

            <div className="aw-quick">
              {QUICK.map((q) => (
                <div key={q.name} className="aw-tile">
                  <img src={asset(q.icon)} width={22} height={22} alt="" />
                  <span className="aw-who">
                    <strong>{q.name}</strong>
                    <small>{q.line}</small>
                  </span>
                  <span className="aw-play"><Play size={11} fill="currentColor" /></span>
                </div>
              ))}
            </div>

            <div className="aw-panels">
              <section className="aw-panel">
                <h3>Active bots</h3>
                <ul className="aw-bots">
                  {BOTS.map((bot, i) => {
                    const joining = bot.state === "joining" && tick % 8 < 5
                    const doing = joining ? "Joining server" : bot.doing[Math.floor((tick + i * 2) / 4) % bot.doing.length]
                    return (
                      <li key={bot.name}>
                        <Face face={bot.face} size={26} />
                        <span className="aw-who">
                          <strong>{bot.name}</strong>
                          <small>{bot.state === "joining" && !joining ? "AFK in spawn" : doing}</small>
                        </span>
                        <span className="aw-state" data-state={joining ? "joining" : "online"}>
                          {joining ? "Joining" : "Online"}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              </section>

              <section className="aw-panel">
                <h3>Running scripts</h3>
                <ul className="aw-scripts">
                  {SCRIPTS.map((s, i) => {
                    const done = ((tick * s.speed * 7 + i * 31) % 100) / 100
                    return (
                      <li key={s.name}>
                        <img src={asset(s.icon)} width={20} height={20} alt="" />
                        <span className="aw-who">
                          <strong>{s.name}</strong>
                          <small>{s.bots} {s.bots === 1 ? "bot" : "bots"}</small>
                        </span>
                        <span className="aw-bar"><span style={{ transform: `scaleX(${0.06 + done * 0.94})` }} /></span>
                        <span className="aw-stop"><Square size={9} fill="currentColor" /></span>
                      </li>
                    )
                  })}
                </ul>
                <div className="aw-log">
                  {log.map(({ id, entry: [who, line] }) => (
                    <p key={id}>
                      <span>{who}</span> {line}
                    </p>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
