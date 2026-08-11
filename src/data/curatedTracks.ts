export type CuratedTrack = { videoId: string; title: string; artist: string; artwork: string }

// Local playback queue. Individual video IDs are more reliable in the IFrame
// Player API than a YouTube Music playlist URL, which may not expose a queue.
export const curatedTracks: CuratedTrack[] = [
  { videoId: 'N0jnLZxYwYc', title: 'Mujhse Mohabbat Ka Izhaar Karta', artist: 'Satrang Music Official', artwork: '/covers/cybercafe-default.webp' },
  { videoId: '3NWMK2MRqIk', title: 'Tumsa Koi Pyaara', artist: 'Kumar Sanu & Alka Yagnik', artwork: '/covers/cybercafe-default.webp' },
  { videoId: 'bga_0ziOOfQ', title: 'Woh Meri Neend Mera Chain', artist: 'Sadhana Sargam', artwork: '/covers/cybercafe-default.webp' },
  { videoId: 'oFxbBeYhLqM', title: 'Saaton Janam Main Tere', artist: 'Kumar Sanu & Alka Yagnik', artwork: '/covers/cybercafe-default.webp' },
  { videoId: 'CTuvMubzXpU', title: 'Jeeta Tha Jiske Liye', artist: 'Kumar Sanu, Alka Yagnik', artwork: '/covers/cybercafe-default.webp' },
  { videoId: '5y_TCKNzAMI', title: 'Tumse Milne Ko Dil', artist: 'Alka Yagnik & Kumar Sanu', artwork: '/covers/cybercafe-default.webp' },
  { videoId: 'fBylcT-TWZw', title: 'Ek Sanam Chahiye', artist: 'Kumar Sanu', artwork: '/covers/cybercafe-default.webp' },
  { videoId: 'lFdSi01tpYM', title: 'Sochenge Tumhe Pyar', artist: 'Kumar Sanu', artwork: '/covers/cybercafe-default.webp' },
  { videoId: 'dDR4oiyjUBA', title: 'Raah Mein Unse Mulaqat', artist: 'Kumar Sanu & Alka Yagnik', artwork: '/covers/cybercafe-default.webp' },
  { videoId: 'otQmzlm-s7Q', title: 'Main Duniya Bhula Doonga', artist: 'Anuradha Paudwal & Kumar Sanu', artwork: '/covers/cybercafe-default.webp' },
]
