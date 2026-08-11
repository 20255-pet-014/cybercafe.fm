import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useEffect } from 'react'
import { Cable } from './decorations/Cable'

export function Background() {
  const pointerX = useMotionValue(.5)
  const pointerY = useMotionValue(.5)
  const smoothX = useSpring(pointerX, { stiffness: 25, damping: 30 })
  const smoothY = useSpring(pointerY, { stiffness: 25, damping: 30 })
  const x = useTransform(smoothX, [0, 1], [-7, 7])
  const y = useTransform(smoothY, [0, 1], [-4, 4])
  useEffect(() => {
    const move = (event: PointerEvent) => { pointerX.set(event.clientX / innerWidth); pointerY.set(event.clientY / innerHeight) }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [pointerX, pointerY])
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden bg-[#111827]" aria-hidden="true">
      <motion.div style={{ x, y }} className="scene-image absolute -inset-3 bg-cover bg-center" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0c1423]/55 via-transparent to-[#080c12]/60" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,transparent_36%,rgba(5,8,13,.48)_100%)]" />
      <div className="monitor-breathe absolute right-[12%] top-[34%] h-36 w-[30%] rounded-full bg-[#8ba7a0]/[.045] blur-3xl" />
      <div className="tube-spill absolute right-[10%] top-0 h-[28%] w-[35%] bg-[radial-gradient(ellipse_at_top,rgba(245,232,200,.14),transparent_65%)]" />
      <div className="absolute -right-5 top-0 hidden h-[45%] w-40 opacity-50 lg:block"><Cable /></div>
      <div className="foreground-chair absolute -bottom-[11%] -left-[7%] hidden h-[50%] w-[22%] rounded-[45%_45%_8%_8%] bg-[#080b0e]/55 blur-[1px] xl:block" />
      <div className="dust absolute inset-0 opacity-25" />
      <div className="grain absolute inset-[-50%] opacity-[.035]" />
    </div>
  )
}
