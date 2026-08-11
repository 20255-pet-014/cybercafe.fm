import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useAnimation, useAnimationFrame, useMotionValue, useReducedMotion } from 'framer-motion'
import type { PlaybackState } from '../../types/player'

type CdDiscProps = { id?: string; title?: string; artwork?: string; playbackState: PlaybackState }

export function CdDisc({ id, title, artwork, playbackState }: CdDiscProps) {
  const angle = useMotionValue(0)
  const scale = useAnimation()
  const reduceMotion = useReducedMotion()
  const [failedArtwork, setFailedArtwork] = useState<string | undefined>()
  useAnimationFrame((_time, delta) => { if (playbackState === 'playing' && !reduceMotion) angle.set((angle.get() + delta * .03) % 360) })
  useEffect(() => { void scale.start({ scale: [1, .965, 1], transition: { duration: .4, ease: 'easeInOut' } }) }, [id, scale])

  return (
    <div className="jewel-wrap relative mx-auto w-[154px] sm:w-[194px] lg:w-[242px]">
      <div className="jewel-case absolute -inset-[7%] hidden rotate-[-3deg] rounded-lg sm:block"><span>mix_04<br/>2006 • don't delete</span></div>
      <motion.div style={{ rotate: angle }} animate={scale} className="cd-disc relative aspect-square rounded-full">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={id ?? 'default-art'} initial={{ opacity: 0, scale: .94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .96 }} transition={{ duration: .35 }} className="cd-art absolute inset-[3.5%] overflow-hidden rounded-full bg-[#b89b73]">
            <img src={failedArtwork === artwork ? '/covers/cybercafe-default.webp' : artwork || '/covers/cybercafe-default.webp'} onError={() => setFailedArtwork(artwork)} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,.32),transparent_19%),repeating-radial-gradient(circle,transparent_0,transparent_8px,rgba(0,0,0,.055)_9px,transparent_10px)]" />
            {!artwork && <span className="absolute left-[18%] top-[20%] max-w-[38%] text-[7px] font-semibold uppercase leading-tight tracking-[.08em] text-white/70 sm:text-[9px]">{title ?? ''}</span>}
          </motion.div>
        </AnimatePresence>
        <div className="cd-spectrum absolute inset-0 rounded-full" />
        <div className="cd-grooves absolute inset-[2%] rounded-full" />
        <div className="cd-ring absolute left-1/2 top-1/2 grid h-[31%] w-[31%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full">
          <span className="cd-ring-text absolute inset-[-9%] rounded-full" />
          <span className="h-[42%] w-[42%] rounded-full border border-white/45 bg-[#111827]/80 shadow-[inset_0_0_6px_rgba(255,255,255,.28)]" />
        </div>
        <div className="absolute left-[24%] top-[8%] h-[25%] w-[6%] rotate-[38deg] rounded-full bg-white/20 blur-[3px]" />
      </motion.div>
      <div className="absolute -bottom-4 left-[12%] right-[12%] h-5 rounded-[50%] bg-black/35 blur-lg" />
    </div>
  )
}
