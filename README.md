<div align="center">

# Cybercafe.fm

### इंटरनेट की वो पुरानी धुनें

A late-night internet radio inspired by Indian cyber cafés, scratched mix CDs,
slow downloads, and the songs that made the wait worthwhile.

[**Enter the café →**](https://cybercafe-fm.vercel.app/)

[![Live](https://img.shields.io/badge/Live-cybercafe--fm.vercel.app-e9a23b?style=for-the-badge)](https://cybercafe-fm.vercel.app/)
![React](https://img.shields.io/badge/React-TypeScript-20232a?style=for-the-badge&logo=react&logoColor=61dafb)
![Vite](https://img.shields.io/badge/Vite-Production-646cff?style=for-the-badge&logo=vite&logoColor=white)

[![Cybercafe.fm live player](public/cybercafe-poster.png)](https://cybercafe-fm.vercel.app/)

</div>

---

## About

Cybercafe.fm turns curated YouTube playlists into a focused, audio-first radio
experience. The interface borrows the warmth of early-2000s Indian computer
rooms while keeping the product clean, responsive, and modern.

No Spotify previews. No visible video player. Just stations, a spinning CD,
room ambience, and music.

## Highlights

- YouTube and YouTube Music playlist playback through the YouTube IFrame API
- Custom audio-player interface with play, pause, seek, volume, next, and previous
- Separate **Purani Yaadein** and **Cyber Classics** stations
- Live track title, channel, artwork, progress, and Media Session metadata
- Favorites, remembered station position, shuffle, and session persistence
- Procedural rain, fan, keyboard, and café-room ambience using Web Audio
- Mix-CD collection and small interactive room details
- Responsive layout for desktop and mobile
- Built-in player diagnostics for easier playback debugging
- No backend and no API key required

## Tech stack

| Technology | Purpose |
| --- | --- |
| React + TypeScript | Component architecture and application state |
| Vite | Development server and production build |
| Tailwind CSS | Responsive styling and visual system |
| Framer Motion | Restrained interface transitions |
| Lucide React | Interface icons |
| YouTube IFrame API | Playlist and track playback |
| Web Audio API | Procedural café ambience |

## Run locally

Requirements: Node.js 18 or newer and npm.

```bash
git clone https://github.com/20255-pet-014/cybercafe.fm.git
cd cybercafe.fm
npm install
cp .env.example .env.local
npm run dev
```

Open the address printed by Vite, normally:

```text
http://localhost:5173
```

Use a standalone Chrome, Firefox, Edge, or Safari window. Embedded IDE previews
can prevent YouTube media playback.

## Playlist configuration

Cybercafe.fm stores only the YouTube playlist ID internally. Both regular
YouTube and YouTube Music playlist links work because they share the same ID.

```env
VITE_YT_PLAYLIST_ID=PLT6rCVofbxZM
VITE_YT_MUSIC_URL=https://music.youtube.com/playlist?list=PLT6rCVofbxZM
```

For this URL:

```text
https://music.youtube.com/playlist?list=PLT6rCVofbxZM
```

the playlist ID is:

```text
PLT6rCVofbxZM
```

Station definitions and their independent fallback queues live in
[`src/data/stations.ts`](src/data/stations.ts).

## Useful commands

```bash
npm run dev      # Start the local development server
npm run lint     # Run ESLint
npm run build    # Type-check and create the production build
npm run preview  # Preview the production build locally
```

## Deploy to Vercel

1. Import this GitHub repository into Vercel.
2. Select the **Vite** framework preset.
3. Use `npm run build` as the build command.
4. Use `dist` as the output directory.
5. Optionally add `VITE_YT_PLAYLIST_ID` in the project environment variables.
6. Deploy.

The current production deployment is available at
[cybercafe-fm.vercel.app](https://cybercafe-fm.vercel.app/).

## Playback notes

- Browsers require a real user click before media can start.
- Ad blockers or strict privacy extensions may block YouTube media requests.
- A playlist owner can disable embedding for individual videos; the player
  automatically exposes useful diagnostics when YouTube reports an error.
- YouTube Music URLs are playlist sources—the actual playback engine is the
  official YouTube IFrame Player API.

## Project status

Cybercafe.fm is an evolving nostalgia-radio experiment. The current release is
YouTube-only for reliable full-track playback and intentionally avoids Spotify's
short embed previews.

---

<div align="center">
Made for the nights when the internet cost ₹20 an hour.
</div>
