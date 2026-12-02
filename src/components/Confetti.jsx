import { useMemo } from 'react'

const COLORS = ['#ff3fb4', '#9b3cff', '#20d6d0', '#ffb52e', '#5dffa8', '#ff6fd6', '#ffffff']

export default function Confetti({ count = 90 }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 1.4,
        duration: 2.8 + Math.random() * 2.4,
        color: COLORS[i % COLORS.length],
        rotate: Math.random() * 720 - 360,
        drift: -30 + Math.random() * 60,
        size: 6 + Math.random() * 8,
      })),
    [count]
  )

  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 0.45,
            backgroundColor: p.color,
            '--rotate': `${p.rotate}deg`,
            '--drift': `${p.drift}vw`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
    </div>
  )
}
