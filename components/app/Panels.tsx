"use client"

import { useEffect, useRef, useState } from "react"
import { Circle, Footprints, Hand, Package, Play, RotateCcw } from "lucide-react"
import Face, { FACES } from "./Face"

/** A slow clock for the small app panels; it stops off-screen and for reduced motion. */
function useTick(ms: number) {
  const root = useRef<HTMLDivElement>(null)
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let visible = false
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting })
    if (root.current) observer.observe(root.current)
    const timer = window.setInterval(() => {
      if (visible && !motion.matches && !document.hidden) setTick((t) => t + 1)
    }, ms)
    return () => { window.clearInterval(timer); observer.disconnect() }
  }, [ms])
  return [root, tick] as const
}

// The same six accounts as the island beside the panel, on the same 12s join-and-leave loop.
const ACCOUNTS: { name: string; face: keyof typeof FACES; doing: string }[] = [
  { name: "Zola", face: "fox", doing: "Collecting kits" },
  { name: "usserwout", face: "amber", doing: "Mining" },
  { name: "EnisTV", face: "ash", doing: "AFK" },
  { name: "MuliGG", face: "moss", doing: "Farming" },
  { name: "MoudTage_", face: "night", doing: "Upgrading GKits" },
  { name: "LogicielX", face: "snow", doing: "Sorting books" },
]

export function AccountsPanel() {
  const [root, tick] = useTick(600)
  const t = (tick * 0.6) % 12
  const rows = ACCOUNTS.map((a, i) => ({ ...a, online: tick === 0 || (t >= 0.4 + i * 0.55 && t < 10.6 + i * 0.15) }))
  const count = rows.filter((r) => r.online).length
  return (
    <div ref={root} className="app-panel" role="img" aria-label="The accounts list in JNbot, showing which accounts are online and what each one is doing.">
      <div aria-hidden="true">
        <div className="app-panel-head">
          <span>Accounts</span>
          <small>{count} / {rows.length} online</small>
        </div>
        <ul className="account-rows">
          {rows.map((row) => (
            <li key={row.name} data-online={row.online ? "" : undefined}>
              <Face face={row.face} size={24} />
              <strong>{row.name}</strong>
              <span className="account-doing">{row.online ? row.doing : "Offline"}</span>
              <span className="account-state"><Circle size={7} fill="currentColor" /></span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

const STEPS = [
  { icon: Footprints, line: "Walk to the chest" },
  { icon: Package, line: "Open chest" },
  { icon: Hand, line: "Take 32 wheat" },
  { icon: Footprints, line: "Walk back" },
]

export function RecorderPanel() {
  const [root, tick] = useTick(1400)
  const current = tick % STEPS.length
  return (
    <div ref={root} className="app-panel" role="img" aria-label="JNbot's recorder: four recorded steps, ready to replay on twelve bots.">
      <div aria-hidden="true">
        <div className="app-panel-head">
          <span className="rec-title"><span className="rec-dot" />walk-to-chest</span>
          <small>4 steps</small>
        </div>
        <ol className="rec-steps">
          {STEPS.map(({ icon: Icon, line }, i) => (
            <li key={line + i} data-current={i === current ? "" : undefined}>
              <Icon size={15} />
              {line}
            </li>
          ))}
        </ol>
        <div className="rec-foot">
          <span className="rec-replay"><Play size={12} fill="currentColor" /> Replay on 12 bots</span>
          <span className="rec-loop"><RotateCcw size={13} /> Loop</span>
        </div>
      </div>
    </div>
  )
}
