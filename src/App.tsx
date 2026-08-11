import { motion } from 'framer-motion'
import { Background } from './components/Background'
import { Header } from './components/Header'
import { Player } from './components/Player'
import { AmbienceMixer } from './components/ambience/AmbienceMixer'
import { MixLibrary } from './components/mixes/MixLibrary'
import { RoomEasterEggs } from './components/room/RoomEasterEggs'
import { SessionWidget } from './components/SessionWidget'
import { useEffect, useState } from 'react'

const statusPhrases = ['56 kbps आठवणी', 'एक गाणं अजून...', 'डाउनलोड 99% वर अडकलंय.', 'LAN connected.', 'Internet Explorer बंद करू नका.']

export default function App() {
  const [statusIndex, setStatusIndex] = useState(0)
  useEffect(() => { const timer = window.setInterval(() => setStatusIndex(value => (value + 1) % statusPhrases.length), 45000); return () => window.clearInterval(timer) }, [])
  return (
    <main className="relative min-h-[100svh] overflow-x-hidden text-white selection:bg-[#e9a23b] selection:text-[#18120d]">
      <Background />
      <RoomEasterEggs />
      <div className="relative mx-auto flex min-h-[100svh] w-full max-w-[1440px] flex-col px-4 sm:px-7 lg:px-10">
        <Header />
        <div className="absolute right-10 top-24 z-10 hidden lg:block"><SessionWidget /></div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .35, duration: .8 }} className="absolute left-5 top-[22%] hidden max-w-[260px] lg:block">
          <p className="devanagari text-2xl font-medium leading-[1.5] text-[#f5e8c8]/85 drop-shadow-lg">इंटरनेट थोड़ा धीमा था,<br/><span className="text-[#e9a23b]">यादें थोड़ी तेज़।</span></p>
        </motion.div>

        <div className="mt-auto flex justify-center pb-5 sm:pb-8 lg:pb-10">
          <Player />
        </div>
        <div className="flex items-center justify-between pb-3 font-mono text-[8px] uppercase tracking-[.14em] text-[#f5e8c8]/35 sm:pb-4"><span>CCF • Room 04</span><span className="devanagari normal-case">{statusPhrases[statusIndex]}</span></div>
      </div>
      <div className="utility-dock"><AmbienceMixer/><MixLibrary/></div>
    </main>
  )
}
