"use client"

import { useEffect, useRef, useState } from "react"
import {
  ArrowLeft, ArrowRight, Banknote, Bell, Bot, Box, ChevronDown, ChevronLeft, ChevronsUpDown, CircleArrowRight,
  CircleHelp, Clock, Cpu, Ellipsis, FileText, Gift, House, PanelRight, Pause, Play, RotateCw, Server, Settings,
  Store, X, type LucideIcon,
} from "lucide-react"
import Face, { FACES } from "./Face"
import { asset } from "@/lib/site"

/**
 * The JNbot desktop app's dashboard, redrawn in HTML from the app's own
 * layout (floating sidebar, transparent header, stat cards, script cards,
 * online bots and active scripts) and its Gold theme. It is an illustration:
 * nothing in it is focusable.
 */

type NavEntry = { icon: LucideIcon; label: string; active?: boolean; group?: boolean }
const NAV: NavEntry[] = [
  { icon: House, label: "Dashboard", active: true },
  { icon: Bot, label: "Botting", group: true },
  { icon: Box, label: "Minecraft", group: true },
  { icon: Server, label: "Advanced", group: true },
  { icon: Store, label: "Marketplace" },
  { icon: Settings, label: "Settings" },
]

type Tone = "accent" | "gold" | "red" | "green"
type Stat = { title: string; icon: LucideIcon; tone: Tone; trend: number[] }
const STATS: Stat[] = [
  { title: "Account worth", icon: Banknote, tone: "accent", trend: [2, 3, 3, 5, 6, 8] },
  { title: "Scripts started", icon: FileText, tone: "gold", trend: [4, 6, 5, 8, 7, 10] },
  { title: "Bots joined", icon: Bot, tone: "red", trend: [3, 5, 4, 6, 9, 8] },
  { title: "Next cooldown in", icon: Gift, tone: "gold", trend: [] },
  { title: "Next cooldown", icon: CircleArrowRight, tone: "green", trend: [] },
  { title: "Online time", icon: Clock, tone: "gold", trend: [5, 4, 6, 7, 6, 9] },
]

const SCRIPTS = [
  { name: "GKit collector", texture: "/minecraft/scene/planks.png", item: "/minecraft/items/chest.png", running: true },
  { name: "Diamond miner", texture: "/minecraft/scene/diamond_ore.png", item: "/minecraft/diamond_pickaxe.png", running: true },
  { name: "Wheat farmer", texture: "/minecraft/world/farmland_moist.png", item: "/minecraft/items/wheat.png", running: false },
  { name: "AFK", texture: "/minecraft/scene/grass_side.png", item: "/minecraft/items/clock.png", running: false },
]

type Account = { name: string; face: keyof typeof FACES; script: string; queued?: boolean }
const BOTS: Account[] = [
  { name: "OreSeeker", face: "amber", script: "Diamond miner" },
  { name: "Kit_Kollector", face: "fox", script: "GKit collector" },
  { name: "Wheatley", face: "moss", script: "Wheat farmer" },
  { name: "Afk_Andy", face: "ash", script: "AFK" },
  { name: "Snowfall_22", face: "snow", script: "GKit collector", queued: true },
]

const ACTIVE = [
  {
    name: "GKit collector",
    preset: "Daily kits",
    total: 24,
    speed: 0.5,
    actions: ["Kit_Kollector · collected kit Daily", "Kit_Kollector · stashing items", "Snowfall_22 · opening /gkit"],
  },
  {
    name: "Diamond miner",
    preset: "Branch mine",
    total: 64,
    speed: 1.1,
    actions: ["OreSeeker · mining diamond ore", "OreSeeker · walking to vein", "OreSeeker · placing torch"],
  },
]

const pad = (n: number) => String(n).padStart(2, "0")
const euro = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 })

function Sparkline({ values }: { values: number[] }) {
  const max = Math.max(...values)
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * 100},${22 - (v / max) * 18}`).join(" ")
  return (
    <svg className="aw-spark" viewBox="0 0 100 24" preserveAspectRatio="none">
      <polyline points={`0,24 ${pts} 100,24`} className="aw-spark-fill" />
      <polyline points={pts} className="aw-spark-line" />
    </svg>
  )
}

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

  const nextKit = 252 - (tick % 252)
  const online = 6 * 3600 + 41 * 60 + tick
  const values: [string, string][] = [
    [euro.format(1240 + Math.floor(tick / 9) * 15), "+€185 this week"],
    [String(312 + Math.floor(tick / 6)), "+41 this week"],
    ["1,086", "+96 this week"],
    [`${pad(Math.floor(nextKit / 60))}:${pad(nextKit % 60)}`, "GKit · Kit_Kollector"],
    ["Ready!", "3 of 7 ready"],
    [`${Math.floor(online / 3600)}h ${pad(Math.floor(online / 60) % 60)}m`, "+38h this week"],
  ]
  const queuedIn = 9 - (tick % 10)

  return (
    <div
      ref={root}
      className="app-window"
      role="img"
      aria-label="The JNbot desktop app: a dashboard with stats, scripts, online bots and active scripts."
    >
      <div className="aw-inner" aria-hidden="true">
        <aside className="aw-sider">
          <span className="aw-lights"><i /><i /><i /></span>
          <span className="aw-profile">
            <span className="aw-avatar"><img src={asset("/minecraft/items/star.png")} width={18} height={18} alt="" /></span>
            <span className="aw-who">
              <strong>Blockvale</strong>
              <small>2 scripts</small>
            </span>
            <ChevronsUpDown size={14} className="aw-tertiary" />
          </span>
          <nav className="aw-menu">
            {NAV.map((entry) => (
              <span key={entry.label} className="aw-item" data-active={entry.active ? "" : undefined}>
                <entry.icon size={16} />
                <span className="aw-label">{entry.label}</span>
                {entry.group && <ChevronDown size={12} className="aw-arrow" />}
              </span>
            ))}
          </nav>
          <span className="aw-trigger"><ChevronLeft size={14} /></span>
        </aside>

        <div className="aw-content">
          <header className="aw-header">
            <span className="aw-round"><CircleHelp size={15} /></span>
            <span className="aw-pill">
              <span><Bell size={14} /><i className="aw-badge" /></span>
              <span><Ellipsis size={15} /></span>
            </span>
            <span className="aw-round"><PanelRight size={15} /></span>
          </header>

          <div className="aw-page">
            <div className="aw-stats">
              {STATS.map((s, i) => (
                <div key={s.title} className="aw-card aw-stat" data-tone={s.tone}>
                  <span className="aw-stat-title">
                    <span className="aw-stat-icon"><s.icon size={15} /></span>
                    {s.title}
                  </span>
                  <strong>{values[i][0]}</strong>
                  <small>{values[i][1]}</small>
                  <span className="aw-stat-foot">
                    {s.trend.length ? <Sparkline values={s.trend} /> : i === 3 ? (
                      <span className="aw-progress"><span style={{ transform: `scaleX(${1 - nextKit / 252})` }} /></span>
                    ) : null}
                  </span>
                </div>
              ))}
            </div>

            <h3 className="aw-heading">Scripts</h3>
            <div className="aw-scripts">
              {SCRIPTS.map((s) => (
                <div key={s.name} className="aw-script">
                  <span className="aw-script-image" style={{ backgroundImage: `url(${asset(s.texture)})` }} />
                  <img className="aw-script-item" src={asset(s.item)} width={44} height={44} alt="" />
                  <span className="aw-script-overlay">
                    <strong>{s.name}</strong>
                    <span className="aw-script-buttons">
                      {s.running ? (
                        <span className="aw-btn aw-btn-danger"><X size={12} /> Stop</span>
                      ) : (
                        <span className="aw-btn">Run</span>
                      )}
                      <Settings size={14} className="aw-script-settings" />
                    </span>
                  </span>
                </div>
              ))}
            </div>

            <hr className="aw-divider" />

            <div className="aw-panels">
              <section className="aw-card aw-panel">
                <h4><Cpu size={18} /> Online bots</h4>
                <ul className="aw-bots">
                  {BOTS.map((bot) => (
                    <li key={bot.name} data-state={bot.queued ? "queued" : "online"}>
                      <span className="aw-face">
                        <Face face={bot.face} size={32} />
                        <i />
                      </span>
                      <span className="aw-who">
                        <strong>{bot.name}</strong>
                        <small>
                          {bot.queued ? <><Clock size={11} /> queued · joins in {queuedIn}s</> : bot.script}
                        </small>
                      </span>
                      <span className="aw-actions">
                        <Pause size={13} />
                        <RotateCw size={13} />
                        <X size={13} className="aw-danger" />
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="aw-card aw-panel">
                <h4><Play size={18} /> Active scripts</h4>
                <ul className="aw-active">
                  {ACTIVE.map((s, i) => {
                    const current = Math.floor((tick * s.speed + i * 13) % s.total) + 1
                    const percent = Math.round((current / s.total) * 100)
                    const eta = Math.max(1, Math.round(((s.total - current) * 6) / s.speed))
                    return (
                      <li key={s.name}>
                        <span className="aw-active-main">
                          <span className="aw-active-title">
                            <strong>{s.name}</strong>
                            <span className="aw-status"><i /> Running</span>
                            <span className="aw-tag">{s.preset}</span>
                          </span>
                          <small>{s.actions[Math.floor(tick / 4) % s.actions.length]}</small>
                          <span className="aw-progress"><span style={{ transform: `scaleX(${current / s.total})` }} /></span>
                          <span className="aw-progress-meta">
                            <b>{percent}%</b> {current} / {s.total}
                            <em><Clock size={10} /> {eta >= 60 ? `${Math.floor(eta / 60)}m ${eta % 60}s` : `${eta}s`} left</em>
                          </span>
                        </span>
                        <span className="aw-actions">
                          <ArrowLeft size={13} />
                          <ArrowRight size={13} />
                          <Pause size={13} />
                          <RotateCw size={13} />
                          <i className="aw-sep" />
                          <X size={13} className="aw-danger" />
                        </span>
                      </li>
                    )
                  })}
                </ul>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
