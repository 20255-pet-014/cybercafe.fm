import type { ReactNode } from 'react'

export function InteractiveObject({ label, className, children, onActivate }: { label: string; className: string; children?: ReactNode; onActivate: () => void }) {
  return <button onClick={onActivate} className={`room-hotspot group ${className}`} aria-label={label}><span className="room-tooltip">{label}</span>{children}</button>
}
