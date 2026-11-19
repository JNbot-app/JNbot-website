/**
 * An original 8×8 pixel face, drawn from a few colours, so every account in the
 * mock app has its own player head without borrowing anyone's skin.
 */
export type FaceStyle = { hair: string; skin: string; eyes: string; fringe?: number }

export const FACES: Record<string, FaceStyle> = {
  amber: { hair: "#3b2611", skin: "#c99a6e", eyes: "#2f6fd6" },
  ash: { hair: "#22252a", skin: "#e2b892", eyes: "#3a8a3f", fringe: 3 },
  fox: { hair: "#c4561c", skin: "#f0c8a0", eyes: "#4a3418" },
  moss: { hair: "#5e6b2c", skin: "#a8744c", eyes: "#20242a", fringe: 1 },
  snow: { hair: "#e8e4dc", skin: "#d8a982", eyes: "#7a3fb8" },
  night: { hair: "#141418", skin: "#7a5236", eyes: "#f5b506", fringe: 2 },
}

const shade = (hex: string, k: number) =>
  "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("")

export default function Face({ face, size = 22 }: { face: keyof typeof FACES; size?: number }) {
  const { hair, skin, eyes, fringe = 0 } = FACES[face]
  const cells: [number, number, string][] = []
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      let fill = skin
      if (y < 2) fill = hair
      else if (y === 2 && (x === 0 || x === 7 || (fringe && x < fringe + 1))) fill = hair
      else if (y === 4 && (x === 1 || x === 5)) fill = "#ffffff"
      else if (y === 4 && (x === 2 || x === 6)) fill = eyes
      else if (y === 6 && (x === 3 || x === 4)) fill = shade(skin, 0.62)
      else if ((x + y * 3) % 7 === 0) fill = shade(skin, 0.9)
      cells.push([x, y, fill])
    }
  }
  return (
    <svg className="face" width={size} height={size} viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden="true">
      {cells.map(([x, y, fill]) => (
        <rect key={`${x}${y}`} x={x} y={y} width={1} height={1} fill={fill} />
      ))}
    </svg>
  )
}
