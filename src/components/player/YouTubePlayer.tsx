import type { RefObject } from 'react'

export function YouTubePlayer({ containerRef }: { containerRef: RefObject<HTMLDivElement | null> }) {
  return <div ref={containerRef} aria-label="YouTube video player" />
}
